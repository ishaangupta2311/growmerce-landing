"use client";
import { useEffect, useState } from "react";
import { useThree } from "@react-three/fiber";
import { CanvasTexture, LinearFilter, SRGBColorSpace } from "three";

// Canvas2D and CSS both interpolate these gradients in sRGB. Read the poster's
// computed stops rather than substituting a second, differently coloured poster.
// This covers Ember's vertical linear and explicit elliptical radial gradients.
function paintGradient(ctx: CanvasRenderingContext2D, layer: string, width: number, height: number) {
  let gradient: CanvasGradient;
  ctx.save();
  // Browsers omit the default 180deg direction when serializing computed CSS.
  if (/^linear-gradient\((?:180deg,\s*)?rgba?\(/.test(layer)) {
    gradient = ctx.createLinearGradient(0, 0, 0, height);
  } else {
    const ellipse = layer.match(/^radial-gradient\(([\d.]+)px ([\d.]+)px at ([\d.]+)% ([\d.]+)%,/);
    if (!ellipse) { ctx.restore(); return; }
    const [, rx, ry, x, y] = ellipse.map(Number);
    ctx.translate(width * x / 100, height * y / 100);
    ctx.scale(rx, ry);
    gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  }
  const stops = [...layer.matchAll(/(rgba?\([^)]+\))(?:\s+([\d.]+)%)?/g)];
  stops.forEach((stop, index) => {
    gradient.addColorStop(stop[2] === undefined ? index / Math.max(1, stops.length - 1) : Number(stop[2]) / 100, stop[1]);
  });
  // Keep the gradient's transform, but fill the whole poster in its own space.
  ctx.restore();
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
}

/** A screen-aligned refraction texture, never a visible plane in the scene. */
export default function useWordmarkBackground() {
  const { gl, invalidate } = useThree();
  const [texture, setTexture] = useState<CanvasTexture>();

  useEffect(() => {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const background = new CanvasTexture(canvas);
    background.colorSpace = SRGBColorSpace;
    background.minFilter = LinearFilter;
    background.generateMipmaps = false;
    let surface = gl.domElement.parentElement;
    while (surface?.parentElement && !getComputedStyle(surface).backgroundImage.includes("linear-gradient(")) {
      surface = surface.parentElement;
    }
    const poster = surface ?? gl.domElement;
    let frame = 0;
    let previous = "";
    const paint = () => {
      frame = 0;
      const rect = gl.domElement.getBoundingClientRect();
      const page = poster.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dpr = gl.getPixelRatio();
      const computed = getComputedStyle(poster);
      const signature = JSON.stringify([rect.width, rect.height, page.width, page.height, page.left - rect.left, page.top - rect.top, dpr, computed.backgroundImage, computed.backgroundColor]);
      if (signature === previous) return;
      previous = signature;
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
      ctx.setTransform(canvas.width / rect.width, 0, 0, canvas.height / rect.height, 0, 0);
      ctx.translate(page.left - rect.left, page.top - rect.top);
      ctx.fillStyle = computed.backgroundColor;
      ctx.fillRect(0, 0, page.width, page.height);
      const layers = computed.backgroundImage.match(/(?:linear|radial)-gradient\((?:[^()]|\([^()]*\))*\)/g);
      if (layers?.length) {
        [...layers].reverse().forEach(layer => paintGradient(ctx, layer, page.width, page.height));
      } else {
        // The standalone R2 lab has no Ember poster ancestor.
        ctx.fillStyle = "#6e1313";
        ctx.fillRect(0, 0, page.width, page.height);
      }
      background.needsUpdate = true;
      setTexture(background);
      invalidate();
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(paint); };
    schedule();
    const observer = new ResizeObserver(schedule);
    observer.observe(poster);
    observer.observe(gl.domElement);
    window.addEventListener("resize", schedule, { passive: true });
    window.addEventListener("scroll", schedule, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("resize", schedule);
      window.removeEventListener("scroll", schedule);
      background.dispose();
    };
  }, [gl, invalidate]);

  return texture;
}
