import { BufferAttribute, BufferGeometry, CanvasTexture, CatmullRomCurve3, RepeatWrapping, SRGBColorSpace, Vector3 } from "three";
import { TOOLS } from "../lantern/types";

export function makeRibbon(){
  const controls=Array.from({length:81},(_,i)=>{
    const u=i/80, a=u*Math.PI*3.2-Math.PI*.35;
    return new Vector3(-Math.cos(a)*1.9,(u-.5)*1.04-.1,Math.sin(a)*.94);
  });
  const curve=new CatmullRomCurve3(controls);
  const segments=600, positions:number[]=[],uvs:number[]=[],indices:number[]=[];
  for(let i=0;i<=segments;i++){
    const u=i/segments, p=curve.getPointAt(u),t=curve.getTangentAt(u);
    const radial=new Vector3(p.x,0,p.z).normalize();
    const width=new Vector3().crossVectors(radial,t).normalize();
    if(width.y<0)width.negate();
    for(const side of [-1,1]){
      const v=p.clone().addScaledVector(width,side*.14);
      positions.push(v.x,v.y,v.z);uvs.push(u,(side+1)/2);
    }
    if(i<segments){const k=i*2;indices.push(k,k+2,k+1,k+1,k+2,k+3);}
  }
  const geometry=new BufferGeometry();
  geometry.setAttribute("position",new BufferAttribute(new Float32Array(positions),3));
  geometry.setAttribute("uv",new BufferAttribute(new Float32Array(uvs),2));
  geometry.setIndex(indices);geometry.computeVertexNormals();
  return geometry;
}
export async function ribbonTexture(maxAnisotropy:number){
  // Bundled font: the ribbon never depends on a Google Fonts/CDN request at runtime.
  await document.fonts.load('700 150px "EmberArchivo"');
  const canvas=document.createElement("canvas");canvas.width=8192;canvas.height=256;
  const ctx=canvas.getContext("2d")!;
  ctx.fillStyle="#e8431f";ctx.fillRect(0,0,8192,256);
  const sheen=ctx.createLinearGradient(0,0,0,256);
  sheen.addColorStop(0,"#ff9360");sheen.addColorStop(.06,"#ee623a");sheen.addColorStop(.55,"#d84623");sheen.addColorStop(1,"#b92e14");
  ctx.fillStyle=sheen;ctx.fillRect(0,0,8192,256);
  ctx.fillStyle="#f6e7d8";ctx.font='700 132px "EmberArchivo", Arial, sans-serif';ctx.textAlign="center";ctx.textBaseline="middle";
  TOOLS.forEach((tool,i)=>ctx.fillText(`${tool.label.toUpperCase()}  ·  ${tool.status.toUpperCase()}  ·`,i*2048+1024,134,1880));
  ctx.fillStyle="rgba(255,231,211,.45)";ctx.fillRect(0,7,8192,2);
  const texture=new CanvasTexture(canvas);texture.colorSpace=SRGBColorSpace;
  texture.wrapS=RepeatWrapping;texture.anisotropy=Math.min(8,maxAnisotropy);
  return texture;
}
