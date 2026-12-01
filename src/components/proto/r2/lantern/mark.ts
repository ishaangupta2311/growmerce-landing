import { Box2, ExtrudeGeometry, Path, Shape, Vector2 } from "three";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";

/** Normalize before extruding: bevels are scene units, not SVG units. */
export async function loadMark(height: number, ceramic: boolean, signal: AbortSignal) {
  const response = await fetch("/brand/mark.svg", { signal });
  if (!response.ok) throw new Error("Could not load Growmerce mark");
  const svg = new SVGLoader().parse(await response.text());
  const shapes = svg.paths.flatMap(path => path.toShapes());
  const bounds = new Box2().setFromPoints(shapes.flatMap(shape => shape.getPoints(12)));
  const center = bounds.getCenter(new Vector2());
  const scale = height / (bounds.max.y - bounds.min.y);
  const normalize = (point: Vector2) => new Vector2((point.x - center.x) * scale, -(point.y - center.y) * scale);
  return shapes.map(shape => {
    const normalized = new Shape(shape.getPoints(ceramic ? 24 : 12).map(normalize));
    normalized.holes = shape.holes.map(hole => new Path(hole.getPoints(ceramic ? 24 : 12).map(normalize)));
    const geometry = new ExtrudeGeometry(normalized, {
      depth: ceramic ? .42 : .06, bevelEnabled: ceramic,
      bevelThickness: .05, bevelSize: .04, bevelSegments: 6, curveSegments: 12, steps: 1,
    });
    geometry.translate(0, 0, ceramic ? -.21 : -.03);
    return geometry;
  });
}
