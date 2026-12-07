import { MeshStandardMaterial, type CanvasTexture } from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { PRODUCTS } from "../../catalog";
import { ATLAS_SIZE, TILE_GUTTER, TILE_H, TILE_W } from "./atlas";

export function createCards(texture: CanvasTexture) {
  const cards = PRODUCTS.map((_, index) => {
    // RoundedBox's three.js geometry keeps the specified 0.035 thickness. Its
    // bevel is clamped to half the thickness rather than extruding a negative depth.
    const geometry = new RoundedBoxGeometry(1, 1.25, 0.035, 4, 0.05);
    const uv = geometry.getAttribute("uv");
    const front = geometry.groups.find((group) => group.materialIndex === 4)!;
    const x = (index % 8) * TILE_W;
    const y = Math.floor(index / 8) * TILE_H;
    for (let vertex = front.start; vertex < front.start + front.count; vertex++) {
      uv.setXY(vertex,
        (x + TILE_GUTTER + uv.getX(vertex) * (TILE_W - 2 * TILE_GUTTER)) / ATLAS_SIZE,
        1 - (y + TILE_GUTTER + (1 - uv.getY(vertex)) * (TILE_H - 2 * TILE_GUTTER)) / ATLAS_SIZE,
      );
    }
    // Collapse the five edge/back groups into two ranges around the front face.
    // Three draw calls per slab, two materials, one shared GPU texture.
    const count = geometry.getAttribute("position").count;
    geometry.clearGroups();
    geometry.addGroup(0, front.start, 0);
    geometry.addGroup(front.start, front.count, 1);
    geometry.addGroup(front.start + front.count, count - front.start - front.count, 0);
    const edge = new MeshStandardMaterial({ color: "#EDE9E1", roughness: 0.95, metalness: 0, transparent: true });
    const face = new MeshStandardMaterial({ map: texture, roughness: 0.9, metalness: 0, transparent: true });
    return { geometry, materials: [edge, face], face, edge };
  });
  return {
    cards,
    dispose() {
      cards.forEach(({ geometry, face, edge }) => { geometry.dispose(); face.dispose(); edge.dispose(); });
      texture.dispose();
      // Release the 64 MB CPU backing store as well as the GPU allocation.
      texture.image.width = texture.image.height = 1;
    },
  };
}

export type CardResources = ReturnType<typeof createCards>;
