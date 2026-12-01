import type { MeshTransmissionMaterial } from "@react-three/drei";
import type { ComponentRef } from "react";
import type { MeshPhysicalMaterial } from "three";

const patched = new WeakSet<object>();

/** Drei's transmission shader samples RGBA but discards A. Retain coverage
 * from the same refracted rays, plus the physical surface reflections. The
 * disc replaces the unrefracted text (NoBlending), then the browser composites
 * its premultiplied RGBA over the real DOM bar. No DOM colour is baked in. */
export function transparentLens(material: ComponentRef<typeof MeshTransmissionMaterial> | null) {
  if (!material || patched.has(material)) return;
  patched.add(material);
  // Drei types its ref as JSX props; the runtime value is a material instance.
  const compile = material.onBeforeCompile as MeshPhysicalMaterial["onBeforeCompile"];
  material.onBeforeCompile = (shader, renderer) => {
    compile(shader, renderer);
    shader.fragmentShader = "float lensCoverage = 0.0;\n" + shader.fragmentShader;
    shader.fragmentShader = shader.fragmentShader.replace(
      "vec3 attenuatedColor = transmittedLight.rgb;",
      `lensCoverage = max(lensCoverage, transmittedLight.a);
       vec3 attenuatedColor = transmittedLight.rgb;`,
    ).replace(
      "#include <opaque_fragment>",
      `// Keep the light reflected by the physical glass even over empty pixels.
       float reflection = clamp(max(max(totalSpecular.r, totalSpecular.g), totalSpecular.b), 0.0, 1.0);
       float coverage = lensCoverage + (1.0 - lensCoverage) * reflection;
       gl_FragColor = vec4(outgoingLight / max(coverage, 0.0001), coverage);`,
    );
  };
  material.customProgramCacheKey = () => "lantern-transparent-transmission-v1";
  material.needsUpdate = true;
}
