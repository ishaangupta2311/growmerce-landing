"use client";
/* eslint-disable react-hooks/immutability -- Animation updates Three.js objects, not React state. */
import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Html, Lightformer, Line, MeshTransmissionMaterial, PerformanceMonitor, RoundedBox, useFBO } from "@react-three/drei";
import {
  AdditiveBlending, CanvasTexture, CatmullRomCurve3, Color, ExtrudeGeometry, Group, MathUtils, MeshStandardMaterial,
  NoToneMapping, Path, PointLight, Shape, SRGBColorSpace, TubeGeometry, Vector2, Vector3, type BufferGeometry, type WebGLRenderTarget,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { RectAreaLightUniformsLib } from "three/examples/jsm/lights/RectAreaLightUniformsLib.js";
import CanvasLifecycle from "./CanvasLifecycle";
import { loadMark } from "./mark";
import { TOOLS, type SceneProps, type SceneRuntime, type Tool } from "./types";
import styles from "./scene.module.css";

function roundedShape(width: number, depth: number, radius: number) {
  const s = new Shape();
  const x = -width / 2, y = -depth / 2, w = width, h = depth, r = radius;
  s.moveTo(x+r,y); s.lineTo(x+w-r,y); s.quadraticCurveTo(x+w,y,x+w,y+r);
  s.lineTo(x+w,y+h-r); s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
  s.lineTo(x+r,y+h); s.quadraticCurveTo(x,y+h,x,y+h-r);
  s.lineTo(x,y+r); s.quadraticCurveTo(x,y,x+r,y);
  return s;
}
function bagGeometry() {
  const outline = roundedShape(1.42, .64, .13);
  outline.holes.push(new Path(roundedShape(1.29, .51, .09).getPoints(12).reverse()));
  const shell = new ExtrudeGeometry(outline, { depth:1.46, bevelEnabled:true, bevelSize:.025, bevelThickness:.025, bevelSegments:5, curveSegments:20, steps:1 });
  shell.rotateX(Math.PI / 2); shell.translate(0, .72, 0);
  const floor = new RoundedBoxGeometry(1.42,.09,.64,3,.04);
  floor.translate(0,-.70,0);
  const nonIndexed = floor.index ? floor.toNonIndexed() : floor;
  const geometry = mergeGeometries([shell, nonIndexed]);
  shell.dispose(); floor.dispose(); if(nonIndexed!==floor)nonIndexed.dispose();
  return geometry;
}
function glowTexture() {
  const canvas = document.createElement("canvas"); canvas.width=canvas.height=512;
  const ctx=canvas.getContext("2d")!;
  const gradient=ctx.createRadialGradient(256,256,0,256,256,256);
  gradient.addColorStop(0,"rgba(255,255,255,1)");gradient.addColorStop(.16,"rgba(255,255,255,.48)");gradient.addColorStop(.5,"rgba(255,255,255,.10)");gradient.addColorStop(1,"rgba(255,255,255,0)");
  ctx.fillStyle=gradient;ctx.fillRect(0,0,512,512);
  return new CanvasTexture(canvas);
}
function lipGeometry() {
  const points=roundedShape(1.36,.58,.11).getPoints(24).slice(0,-1).map(p=>new Vector3(p.x,0,p.y));
  return new TubeGeometry(new CatmullRomCurve3(points,true),160,.018,8,true);
}
const rimVertex=`
  varying vec3 vNormal; varying vec3 vView; varying float vSide;
  void main(){
    vec4 view=modelViewMatrix*vec4(position,1.);
    vNormal=normalize(normalMatrix*normal); vView=-view.xyz; vSide=position.x;
    gl_Position=projectionMatrix*view;
  }`;
const rimFragment=`
  varying vec3 vNormal; varying vec3 vView; varying float vSide;
  uniform float rimPower; uniform float rimStrength;
  void main(){
    float edge=pow(1.-abs(dot(normalize(vNormal),normalize(vView))),rimPower);
    vec3 tint=mix(vec3(.48,.68,1.),vec3(1.,.72,.42),smoothstep(-.6,.7,vSide));
    gl_FragColor=vec4(tint,edge*rimStrength);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;
const curtainVertex = `varying vec2 vUv; void main(){vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const curtainFragment = `
  varying vec2 vUv; uniform float time; uniform float progress; uniform vec2 pointer;
  float hash(float x){return fract(sin(x*127.1)*43758.5453);}
  float noise(float x){float i=floor(x),f=fract(x);return mix(hash(i),hash(i+1.),f*f*(3.-2.*f));}
  void main(){
    vec2 p=vUv; float n=noise(floor(p.x*44.)+time*.05)*.57+noise(floor(p.x*44.)*2.1+time*.025)*.28+noise(floor(p.x*44.)*4.2)*.15;
    float bands=smoothstep(.25,1.,n)*pow(1.-p.y,1.6)*.48;
    bands += .12*exp(-pow((p.x-(pointer.x*.5+.5))*8.,2.))*pow(1.-p.y,2.);
    vec3 col=mix(vec3(.025,.035,.10),vec3(.20,.29,.76),bands);
    float blue=exp(-dot((p-vec2(.57,.36))*vec2(4.,3.5),(p-vec2(.57,.36))*vec2(4.,3.5)));
    float warm=exp(-dot((p-vec2(.35,.22))*vec2(9.,7.),(p-vec2(.35,.22))*vec2(9.,7.)));
    float ice=exp(-dot((p-vec2(.52,.21))*vec2(12.,9.),(p-vec2(.52,.21))*vec2(12.,9.)));
    col+=blue*vec3(.035,.065,.3)+warm*vec3(.37,.16,.055)+ice*vec3(.11,.13,.24);
    col*=1.+progress*.3;
    float alpha=smoothstep(.06,.32,p.y)*smoothstep(.14,.42,1.-p.y)*smoothstep(0.,.2,p.x)*smoothstep(0.,.2,1.-p.x);
    gl_FragColor=vec4(col,alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;

function Lighting() {
  useEffect(() => { RectAreaLightUniformsLib.init(); }, []);
  return <>
    <ambientLight intensity={.15} color="#e8edff" />
    <rectAreaLight position={[-3,3,3]} width={1.5} height={4} color="#E8EDFF" intensity={2.5} onUpdate={light=>light.lookAt(0,0,0)} />
    <pointLight position={[2.5,-.3,-1.5]} color="#FFB15C" intensity={5} distance={7} />
    <Environment resolution={256} frames={1} environmentIntensity={1}>
      <Lightformer form="rect" intensity={12} color="#f5f8ff" scale={[.7,6,1]} position={[-3,1,2]} target={[0,0,0]} />
      <Lightformer form="rect" intensity={10} color="#ffffff" scale={[.45,6,1]} position={[3,0,2]} target={[0,0,0]} />
      <Lightformer form="rect" intensity={5} color="#ffffff" scale={[4,2,1]} position={[0,4,1]} target={[0,0,0]} />
      <Lightformer form="rect" intensity={8} color="#f6f8ff" scale={[3,.35,1]} position={[0,2.5,4]} target={[0,0,0]} />
      <Lightformer form="rect" intensity={3} color="#f5f7ff" scale={[3,5,1]} position={[1,1,5]} target={[0,0,0]} />
      <Lightformer form="rect" intensity={6} color="#a9bcff" scale={[.35,4,1]} position={[-2,0,-3]} target={[0,0,0]} />
      <Lightformer form="rect" intensity={8} color="#ffca8c" scale={[.4,4,1]} position={[2,-.5,-2]} target={[0,0,0]} />
    </Environment>
  </>;
}
function Icon({ tool, live }: { tool:Tool; live:boolean }) {
  const material = <meshStandardMaterial color={live ? "#ffffff" : "#c9d5ff"} emissive={live ? "#e8edff" : "#8fa4ff"} emissiveIntensity={live?1.6:.6} roughness={.35} />;
  return <group position={[0,0,.235]} scale={.95}>
    {tool==="growsearch" ? <>
      <mesh position={[-.025,.02,0]}><torusGeometry args={[.085,.013,10,40]}/>{material}</mesh>
      <mesh position={[.075,-.08,0]} rotation={[0,0,.8]}><capsuleGeometry args={[.013,.085,4,8]}/>{material}</mesh>
    </> : tool==="assistant" ? <>
      <RoundedBox args={[.21,.15,.035]} radius={.04} smoothness={3}>{material}</RoundedBox>
      <mesh position={[-.05,-.085,0]} rotation={[0,0,Math.PI]}><coneGeometry args={[.037,.07,3]}/>{material}</mesh>
    </> : (tool==="voice" ? [-.1,-.05,0,.05,.1] : [-.085,0,.085]).map((x,i)=><mesh key={x} position={[x,tool==="analytics" ? [-.03,.02,-.005][i] : 0,0]}>
      <capsuleGeometry args={[.012,tool==="voice" ? [.055,.15,.09,.19,.06][i] : [.10,.20,.15][i],4,8]}/>{material}
    </mesh>)}
  </group>;
}
function ToolCube({ index, progress, time, hover, onHover, onSelect, bag, lightTier }: {
  index:number; progress:{current:number}; time:{current:number}; hover:number;
  onHover:(index:number)=>void; onSelect?:SceneProps["onSelect"]; bag:React.RefObject<Group|null>;
  lightTier:boolean;
}) {
  const node=useRef<Group>(null);
  const tool=TOOLS[index];
  useFrame((_,delta)=>{
    if(!node.current)return;
    const p=progress.current, t=time.current;
    const angle=index*Math.PI/2 + Math.PI*.23 + t*Math.PI*2/26 + p*Math.PI*1.2;
    const radius=2.12*(1-p);
    const targetX=Math.cos(angle)*radius+(-.51+index*.34)*p;
    const targetY=Math.sin(angle)*.69*(1-p)+.53*p+Math.sin(p*Math.PI)*.52;
    const targetZ=Math.sin(angle)*.5*(1-p)+(index<2?.12:-.12)*p;
    node.current.position.set(targetX,targetY,targetZ);
    if(bag.current){
      node.current.rotation.x=MathUtils.damp(node.current.rotation.x,bag.current.rotation.x*.4,6.7,Math.min(delta,.05));
      node.current.rotation.y=MathUtils.damp(node.current.rotation.y,bag.current.rotation.y*.5,6.7,Math.min(delta,.05));
      node.current.rotation.z=Math.sin(t*.4+index)*.08*(1-p);
    }
    const scale=(hover===index?1.18:1)*(1-.43*p);
    node.current.scale.lerp({x:scale,y:scale,z:scale},1-Math.exp(-9*delta));
  });
  return <group ref={node} onPointerOver={e=>{e.stopPropagation();onHover(index);}} onPointerOut={()=>onHover(-1)} onClick={e=>{e.stopPropagation();onSelect?.(tool.id);}}>
    <RoundedBox args={[.43,.43,.43]} radius={.085} smoothness={4}>
      <meshPhysicalMaterial color={index===0?"#dce4ff":"#9fb0ff"} transmission={lightTier?0:.85} transparent={lightTier} opacity={lightTier?.4:1} thickness={.5} roughness={index===0?.12:.32} clearcoat={1} clearcoatRoughness={.1} ior={1.4} />
    </RoundedBox>
    <Icon tool={tool.id} live={index===0}/>
    {index===0 && <mesh position={[.18,.21,.12]}><sphereGeometry args={[.035,16,12]}/><meshBasicMaterial color="#ffb15c" toneMapped={false}/></mesh>}
    {hover===index && <Html center position={[0,-.37,0]} zIndexRange={[3,2]} style={{pointerEvents:"none"}}>
      <div className={styles.tooltip}>{tool.label} · <b>{tool.status}</b></div>
    </Html>}
  </group>;
}
function Scene(props:SceneProps & SceneRuntime) {
  const { onFailure } = props;
  const [assets,setAssets]=useState<{body:BufferGeometry;lip:TubeGeometry;mark:ExtrudeGeometry[];glow:CanvasTexture}|null>(null);
  const bag=useRef<Group>(null), handle=useRef<Group>(null), markMaterial=useRef<MeshStandardMaterial>(null), light=useRef<PointLight>(null);
  const progress=useRef(0), time=useRef(0), pulse=useRef(0), pointer=useRef(new Vector2());
  const orbitGroup=useRef<Group>(null);
  const [hover,setHover]=useState(-1);
  const {gl,size}=useThree();
  // Shared by the body, lip and handles; quality never drops below 1024.
  // Their resolution={16} only shrinks drei's unused internal targets.
  const refraction=useFBO(1024,1024,{samples:2});
  useEffect(()=>{gl.transmissionResolutionScale=Math.min(.5,2048/(Math.max(size.width,size.height)*1.5));},[gl,size.width,size.height]);
  const uniforms=useMemo(()=>({time:{value:0},progress:{value:0},pointer:{value:new Vector2()}}),[]);
  const orbit=useMemo(()=>Array.from({length:129},(_,i)=>{const a=i/128*Math.PI*2;return [Math.cos(a)*2.12,Math.sin(a)*.69,Math.sin(a)*.5] as [number,number,number];}),[]);
  useEffect(()=>{
    const abort=new AbortController(); let owned:typeof assets=null;
    void loadMark(.65,false,abort.signal).then(mark=>{
      if(abort.signal.aborted){mark.forEach(g=>g.dispose());return;}
      owned={body:bagGeometry(),lip:lipGeometry(),mark,glow:glowTexture()};setAssets(owned);
    }).catch(()=>{if(!abort.signal.aborted)onFailure();});
    return()=>{abort.abort();owned?.body.dispose();owned?.lip.dispose();owned?.mark.forEach(g=>g.dispose());owned?.glow.dispose();};
  },[onFailure]);
  useEffect(()=>{gl.domElement.style.cursor=hover>=0?"pointer":"";return()=>{gl.domElement.style.cursor="";};},[hover,gl]);
  useFrame((state,delta)=>{
    if(!props.active)return;
    const dt=Math.min(delta,.05);time.current+=dt;
    const raw=props.scrollProgress?.current ?? 0;
    progress.current=MathUtils.damp(progress.current,Number.isFinite(raw)?MathUtils.clamp(raw,0,1):0,7,dt);
    pointer.current.lerp(state.pointer,1-Math.exp(-7.5*dt));
    const t=time.current,p=progress.current;
    if(orbitGroup.current)orbitGroup.current.visible=p<.96;
    uniforms.time.value=t;uniforms.progress.value=p;uniforms.pointer.value.copy(pointer.current);
    if(bag.current){
      bag.current.position.y=Math.sin(t*Math.PI/3)*.05-.08;
      bag.current.rotation.y=MathUtils.clamp(.18+pointer.current.x*.15+Math.sin(t*Math.PI*2/11)*.055,-.244,.244);
      bag.current.rotation.x=MathUtils.clamp(.085-pointer.current.y*.04,-.105,.105);
    }
    if(handle.current)handle.current.rotation.z=Math.sin(t*.7)*.026;
    pulse.current=Math.max(0,pulse.current-dt*2);
    if(markMaterial.current)markMaterial.current.emissiveIntensity=2.4+p*1.6+pulse.current*1.5;
    if(light.current)light.current.intensity=.7+p*.5+pulse.current*.4;
    const wrapper=gl.domElement.closest("[data-r2-scene]") as HTMLElement|null;
    if(wrapper){wrapper.dataset.progress=p.toFixed(3);wrapper.dataset.time=t.toFixed(2);}
  });
  const onHover=(i:number)=>{setHover(i);if(i>=0)pulse.current=1;};
  return <>
    <Lighting/>
    <mesh position={[0,0,-3.2]}><planeGeometry args={[15,6.2]}/><shaderMaterial vertexShader={curtainVertex} fragmentShader={curtainFragment} uniforms={uniforms} transparent depthWrite={false}/></mesh>
    <group ref={orbitGroup}>
      <Line points={orbit} color="#8fa4ff" lineWidth={.65} transparent opacity={.2} dashed dashSize={.045} gapSize={.075}/>
    </group>
    {assets && <>
      <group ref={bag} scale={1.35}>
        <mesh geometry={assets.body} layers={2}>
          <MeshTransmissionMaterial buffer={refraction.texture} transmission={1} thickness={.12} roughness={.025} ior={1.46}
            chromaticAberration={.018} anisotropicBlur={0} distortion={0}
            color="#ffffff" attenuationColor="#ffffff" attenuationDistance={100} clearcoat={1} clearcoatRoughness={.035} depthWrite={false}
            samples={props.light?2:6} resolution={16}/>
        </mesh>
        <mesh geometry={assets.body} scale={1.001} layers={2}>
          <shaderMaterial vertexShader={rimVertex} fragmentShader={rimFragment} uniforms={{rimPower:{value:4},rimStrength:{value:.55}}} transparent blending={AdditiveBlending} depthWrite={false}/>
        </mesh>
        <mesh geometry={assets.lip} position={[0,.74,0]} layers={2}>
          <MeshTransmissionMaterial buffer={refraction.texture} samples={2} resolution={16} color="#ffffff" transmission={1} thickness={.04} roughness={.025} ior={1.46} clearcoat={.3} chromaticAberration={.012} anisotropicBlur={0}/>
        </mesh>
        <group ref={handle} position={[0,.72,0]}>
          {[-.22,.22].map(z=><group key={z} position={[0,0,z]}>
            <mesh layers={2}><torusGeometry args={[.36,.052,16,80,Math.PI]}/>
              <MeshTransmissionMaterial buffer={refraction.texture} samples={2} resolution={16} color="#ffffff" transmission={1} thickness={.1} roughness={.025} ior={1.46} clearcoat={1} envMapIntensity={3} chromaticAberration={.018} anisotropicBlur={0}/>
            </mesh>
            <mesh layers={2} scale={1.001}><torusGeometry args={[.36,.052,16,80,Math.PI]}/>
              <shaderMaterial vertexShader={rimVertex} fragmentShader={rimFragment} uniforms={{rimPower:{value:2},rimStrength:{value:.9}}} transparent blending={AdditiveBlending} depthWrite={false}/>
            </mesh>
          </group>)}
        </group>
        <group position={[0,-.09,0]}>
          {assets.mark.map((geometry,i)=><mesh key={i} geometry={geometry} layers={1}>
            <meshStandardMaterial ref={i===0?markMaterial:undefined} color="#e8edff" emissive="#ffffff" emissiveIntensity={2.4} roughness={.25}/>
          </mesh>)}
          <sprite layers={1} scale={[1.25,1.25,1]} position={[0,0,-.06]}><spriteMaterial map={assets.glow} color="#b9ceff" opacity={.24} blending={AdditiveBlending} depthWrite={false}/></sprite>
          <pointLight ref={light} color="#d9e4ff" intensity={.7} distance={3} decay={2}/>
        </group>
      </group>
      <sprite position={[0,-1.25,0]} scale={[2.8,.45,1]}><spriteMaterial map={assets.glow} color="#8fa4ff" opacity={.3} blending={AdditiveBlending} depthWrite={false}/></sprite>
      {TOOLS.map((tool,i)=><ToolCube key={tool.id} index={i} progress={progress} time={time} hover={hover} onHover={onHover} onSelect={props.onSelect} bag={bag} lightTier={props.light}/>)}
      <CanvasLifecycle {...props}/>
      <GlassRenderer refraction={refraction}/>
    </>}
  </>;
}

/** Capture the backdrop once, render the glass, then draw the emissive mark at
 * canvas resolution. Depth testing still lets orbiting tools pass in front. */
function GlassRenderer({refraction}:{refraction:WebGLRenderTarget}) {
  useFrame(({gl,scene,camera})=>{
    const mask=camera.layers.mask, autoClear=gl.autoClear, toneMapping=gl.toneMapping, target=gl.getRenderTarget();
    // One shared glass capture, excluding all glass and the emissive mark. This
    // prevents handles feeding the bag's previous frame back into themselves.
    camera.layers.set(0);
    gl.toneMapping=NoToneMapping;
    gl.setRenderTarget(refraction);
    gl.render(scene,camera);
    gl.toneMapping=toneMapping;
    gl.setRenderTarget(target);
    camera.layers.enable(2);
    gl.render(scene,camera);
    const triangles=gl.info.render.triangles;
    gl.autoClear=false;
    camera.layers.set(1);
    gl.render(scene,camera);
    const wrapper=gl.domElement.closest("[data-r2-scene]") as HTMLElement|null;
    if(wrapper)wrapper.dataset.triangles=String(triangles+gl.info.render.triangles);
    camera.layers.mask=mask;
    gl.autoClear=autoClear;
  },1);
  return null;
}
export default function BagCanvas(props:SceneProps & SceneRuntime) {
  return <Canvas frameloop={props.active?"always":"demand"} dpr={props.light?1:[1,1.5]}
    camera={{fov:32,position:[-1.1,1.35,6.1],near:.1,far:30}}
    gl={{antialias:true,alpha:true,powerPreference:"high-performance"}}
    onCreated={({gl,camera})=>{gl.setClearColor(new Color("#070a1f"),0);gl.outputColorSpace=SRGBColorSpace;gl.transmissionResolutionScale=.5;camera.lookAt(0,.1,0);}}
    fallback={null}>
    <PerformanceMonitor bounds={()=>[52,59]} ms={500} iterations={4} onDecline={props.onDecline} flipflops={2} onFallback={props.onDecline}/>
    <Scene {...props}/>
  </Canvas>;
}
