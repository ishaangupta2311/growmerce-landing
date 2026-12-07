"use client";
/* eslint-disable react-hooks/immutability -- Animation updates Three.js GPU objects outside React render. */
import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { ContactShadows, Environment, Html, Lightformer, OrbitControls } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { Color, DoubleSide, MathUtils, ShaderChunk, SRGBColorSpace, Vector2, type BufferGeometry, type CanvasTexture, type ExtrudeGeometry, type Group, type Mesh, type MeshBasicMaterial, type MeshPhysicalMaterial, type PerspectiveCamera } from "three";
import CanvasLifecycle from "../lantern/CanvasLifecycle";
import { loadMark } from "../lantern/mark";
import { TOOLS, type SceneRuntime } from "../lantern/types";
import type { EmberSceneProps } from "./EmberScene";
import { makeRibbon, ribbonTexture } from "./ribbon";
import styles from "./scene.module.css";

/** Test read-outs on the scene wrapper (data-progress, data-time, ...) only
    with ?qa in the URL: otherwise they were DOM writes on every frame. */
const QA=typeof window!=="undefined"&&new URLSearchParams(window.location.search).has("qa");
type Props=EmberSceneProps & SceneRuntime & {localSelectionKey?:number; capture?:boolean};
/* Frame pacing. The canvas never renders on its own (frameloop "never"); the
   ticker below draws each frame itself with advance(): 60 fps
   while anything is happening (pointer over the scene, scroll dolly, a tool
   turning into place, hover glow), 30 fps while the G only drifts. A 120 Hz
   screen no longer draws it 120 times a second, and the idle drift costs half.
   The motion itself is time-based, so its speed is the same at either rate. */
const BUSY_FPS=60,IDLE_FPS=30;
function Scene({active,light,onReady,onFailure,onDecline,scrollProgress,selectedTool,selectionKey=0,localSelectionKey=0,onSelect,capture=false}:Props){
  const {gl,camera:rawCamera,advance}=useThree();
  const camera=rawCamera as PerspectiveCamera;
  const [assets,setAssets]=useState<{mark:ExtrudeGeometry[];ribbon:BufferGeometry;texture:CanvasTexture}|null>(null);
  const sculpture=useRef<Group>(null),ribbon=useRef<Group>(null),material=useRef<MeshPhysicalMaterial>(null);
  const controls=useRef<OrbitControlsImpl>(null);
  const motion=useRef({time:0,progress:0,offset:0,target:null as number|null,selection:undefined as string|undefined,selectionKey:0,localSelectionKey:0,downX:0,downY:0});
  const [hover,setHover]=useState<number|null>(null);
  const highlight=useMemo(()=>({value:-1}),[]);
  const strength=useMemo(()=>({value:0}),[]);
  /* The ground shadow fades out near the canvas's sides and bottom. Without
     this its soft edge ran into the canvas edge, most of all as the camera
     dollies in on scroll, and showed as a hard-edged darker box on the hero
     gradient. Only the shadow fades; the G and ribbon are untouched. */
  const shadow=useRef<Group>(null);
  const canvasPx=useMemo(()=>({value:new Vector2(1,1)}),[]);
  const size=useThree(s=>s.size),dpr=useThree(s=>s.viewport.dpr);
  useEffect(()=>{canvasPx.value.set(size.width*dpr,size.height*dpr);},[size,dpr,canvasPx]);
  useEffect(()=>{
    const mat=(shadow.current?.children[0] as Mesh|undefined)?.material as MeshBasicMaterial|undefined;
    if(!mat)return;
    mat.onBeforeCompile=shader=>{
      shader.uniforms.uCanvasPx=canvasPx;
      shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nuniform vec2 uCanvasPx;')
        .replace('#include <opaque_fragment>',`#include <opaque_fragment>
vec2 edgePx=uCanvasPx*vec2(.12,.1);
gl_FragColor.a*=smoothstep(0.,edgePx.x,gl_FragCoord.x)*smoothstep(0.,edgePx.x,uCanvasPx.x-gl_FragCoord.x)*smoothstep(0.,edgePx.y,gl_FragCoord.y);`);
    };
    mat.needsUpdate=true;
  },[assets,canvasPx]);
  useEffect(()=>{
    const abort=new AbortController();let owned:typeof assets=null;
    void (async()=>{
      const texture=await ribbonTexture(gl.capabilities.getMaxAnisotropy());
      if(abort.signal.aborted){texture.dispose();return;}
      try{
        const mark=await loadMark(2.2,true,abort.signal);
        if(abort.signal.aborted){mark.forEach(g=>g.dispose());texture.dispose();return;}
        owned={mark,texture,ribbon:makeRibbon()};setAssets(owned);
      }catch(error){texture.dispose();throw error;}
    })().catch(()=>{if(!abort.signal.aborted)onFailure();});
    return()=>{abort.abort();owned?.mark.forEach(g=>g.dispose());owned?.ribbon.dispose();owned?.texture.dispose();};
  },[gl,onFailure]);
  useEffect(()=>{gl.domElement.style.cursor=hover!==null?"pointer":"grab";return()=>{gl.domElement.style.cursor="";};},[gl,hover]);
  const busy=useRef(true),pointerIn=useRef(false);
  const pace=useRef({frames:0,slow:0,strikes:0,declined:false});
  useEffect(()=>{
    const el=gl.domElement;
    const enter=()=>{pointerIn.current=true;},leave=()=>{pointerIn.current=false;};
    const scroll=()=>{busy.current=true;};
    el.addEventListener("pointerenter",enter);el.addEventListener("pointerdown",enter);el.addEventListener("pointerleave",leave);
    window.addEventListener("scroll",scroll,{passive:true});
    return()=>{el.removeEventListener("pointerenter",enter);el.removeEventListener("pointerdown",enter);el.removeEventListener("pointerleave",leave);window.removeEventListener("scroll",scroll);};
  },[gl]);
  useEffect(()=>{
    if(!active||capture)return;
    let raf=0,last=-Infinity;
    // 3 ms of slack so a 60 Hz screen hits every frame (or every other one at 30 fps).
    // advance() takes seconds. (invalidate() would not do: called every frame,
    // fiber's demand loop draws only every other one.)
    const tick=(t:number)=>{
      raf=requestAnimationFrame(tick);
      const interval=1000/(busy.current||pointerIn.current?BUSY_FPS:IDLE_FPS);
      if(t-last>=interval-3){last=t;advance(t/1000);}
    };
    raf=requestAnimationFrame(tick);
    return()=>cancelAnimationFrame(raf);
  },[active,capture,advance]);
  useFrame((_,delta)=>{
    if(!active||!assets)return;
    const dt=Math.min(delta,.05),m=motion.current;
    m.time=capture?2:m.time+dt;
    const raw=scrollProgress?.current??0;
    const goal=Number.isFinite(raw)?MathUtils.clamp(raw,0,1):0;
    const settling=Math.abs(goal-m.progress)>1e-3;
    m.progress=MathUtils.damp(m.progress,goal,6,dt);
    // Slow-device fallback (what drei's PerformanceMonitor did before, which
    // would misread the 30 fps idle pace as a slow device): if most frames
    // over two windows arrive at under ~70% of the pace asked for, drop to the
    // light tier once. Gaps over 250 ms are pauses (off screen), not slowness.
    if(!capture&&!pace.current.declined&&delta<.25){
      const p=pace.current,expected=1/(busy.current||pointerIn.current?BUSY_FPS:IDLE_FPS);
      p.frames++;if(delta>expected*1.43)p.slow++;
      if(p.frames>=90){if(p.slow/p.frames>.5)p.strikes++;else p.strikes=0;p.frames=p.slow=0;if(p.strikes>=2){p.declined=true;onDecline();}}
    }
    if(selectedTool!==m.selection||selectionKey!==m.selectionKey||localSelectionKey!==m.localSelectionKey){
      m.selection=selectedTool;m.selectionKey=selectionKey;m.localSelectionKey=localSelectionKey;
      const index=TOOLS.findIndex(tool=>tool.id===selectedTool);
      if(index>=0){
        // The broad front arc's middle is u=.27. Move the selected quarter to it.
        const target=(index+.5)/4-.27-m.progress*.9;
        m.target=m.offset+MathUtils.euclideanModulo(target-m.offset+.5,1)-.5;
      }
    }
    // A fresh request always wins over hover; idle drift resumes after settling.
    if(capture){m.offset=.125-.27;m.target=null;}
    else if(m.target!==null){m.offset=MathUtils.damp(m.offset,m.target,6,dt);if(Math.abs(m.offset-m.target)<.001)m.target=null;}
    else if(hover===null)m.offset+=dt*.02;
    assets.texture.offset.x=m.offset+m.progress*.9;
    if(sculpture.current){sculpture.current.rotation.y=Math.sin(m.time*Math.PI/5)*.105;sculpture.current.position.y=Math.sin(m.time*Math.PI/4)*.025;}
    if(ribbon.current)ribbon.current.scale.setScalar(1+Math.sin(m.time*Math.PI/4)*.012);
    // Preserve OrbitControls' azimuth while dollying along its camera ray.
    const radius=(capture?7.3:6)-m.progress*2.4;
    camera.position.setLength(radius);
    if(controls.current){controls.current.minPolarAngle=controls.current.maxPolarAngle=Math.PI/2-.08-m.progress*.16;}
    highlight.value=hover??-1;strength.value=MathUtils.damp(strength.value,hover===null?0:1,10,dt);
    busy.current=settling||m.target!==null||hover!==null||strength.value>.01;
    const wrapper=QA&&gl.domElement.closest("[data-r2-scene]") as HTMLElement|null;
    if(wrapper){wrapper.dataset.progress=m.progress.toFixed(3);wrapper.dataset.time=m.time.toFixed(2);wrapper.dataset.offset=assets.texture.offset.x.toFixed(4);wrapper.dataset.target=m.target===null?"idle":m.target.toFixed(4);wrapper.dataset.selection=m.selection??"";wrapper.dataset.selectionKey=String(m.selectionKey);wrapper.dataset.localSelectionKey=String(m.localSelectionKey);wrapper.dataset.triangles=String(gl.info.render.triangles);}
  });
  const wordAt=(e:ThreeEvent<PointerEvent|MouseEvent>)=>{
    let u=(e.uv?.x??0)+(assets?.texture.offset.x??0);
    if(e.face && e.face.normal.clone().transformDirection(e.object.matrixWorld).dot(e.ray.direction)>0)u=1-u;
    return Math.min(3,Math.floor(MathUtils.euclideanModulo(u,1)*4));
  };
  return <>
    <ambientLight intensity={.35} color="#ffe5cb"/>
    <directionalLight position={[3,4,4]} intensity={2.5} color="#ffddba"/>
    <directionalLight position={[-3,1,2]} intensity={.45} color="#ff7a33"/>
    <spotLight position={[0,3,-3]} intensity={16} angle={.65} penumbra={1} color="#fff4e8"/>
    <Environment frames={1} resolution={256} environmentIntensity={.45}>
      <Lightformer form="rect" intensity={3} color="#fff2df" position={[3,4,3]} scale={[4,4,1]} target={[0,0,0]}/>
      <Lightformer form="rect" intensity={2} color="#ffb76b" position={[-4,0,2]} scale={[2,5,1]} target={[0,0,0]}/>
      <Lightformer form="rect" intensity={4} color="#fff7ec" position={[0,2,-3]} scale={[4,.7,1]} target={[0,0,0]}/>
    </Environment>
    {assets&&<>
      <group ref={sculpture} rotation={[.04,0,0]} position={[0,.02,0]}>
        {assets.mark.map((geometry,i)=><mesh key={i} geometry={geometry}>
          <meshPhysicalMaterial color="#f3dcc6" roughness={.55} metalness={0} clearcoat={.3} clearcoatRoughness={.5}
            emissive="#ff7a33" emissiveIntensity={i===0?0:.5} dithering/>
        </mesh>)}
        <group ref={ribbon} rotation={[.31,0,.244]}>
          <mesh geometry={assets.ribbon}
            onPointerMove={e=>{e.stopPropagation();setHover(wordAt(e));}}
            onPointerOut={()=>setHover(null)}
            onPointerDown={e=>{motion.current.downX=e.clientX;motion.current.downY=e.clientY;}}
            onClick={e=>{if(Math.hypot(e.clientX-motion.current.downX,e.clientY-motion.current.downY)>5)return;e.stopPropagation();onSelect?.(TOOLS[wordAt(e)].id);}}>
            <meshPhysicalMaterial ref={material} color="#ffffff" map={assets.texture} roughness={.22} side={DoubleSide} emissiveMap={assets.texture} emissive="#f6e7d8" emissiveIntensity={.16} dithering
              onBeforeCompile={shader=>{
                shader.uniforms.uHoverCell=highlight;shader.uniforms.uHoverStrength=strength;
                shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nuniform float uHoverCell;\nuniform float uHoverStrength;');
                shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`vec2 ribbonUv=vMapUv;\nif(!gl_FrontFacing)ribbonUv.x=1.-ribbonUv.x;\n${ShaderChunk.map_fragment.replaceAll('vMapUv','ribbonUv')}`);
                shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',`${ShaderChunk.emissivemap_fragment.replaceAll('vEmissiveMapUv','ribbonUv')}\nfloat cell=floor(fract(ribbonUv.x)*4.);\nfloat ink=smoothstep(.35,.75,texture2D(map,ribbonUv).g);\ntotalEmissiveRadiance+=vec3(1.,.8,.6)*ink*uHoverStrength*(1.-step(.1,abs(cell-uHoverCell)));`);
              }}/>
          </mesh>
        </group>
        {hover!==null&&<Html center position={[0,1.45,0]} zIndexRange={[3,2]} style={{pointerEvents:"none"}}><span className={styles.tooltip}>{TOOLS[hover].label} · {TOOLS[hover].status}</span></Html>}
      </group>
      <ContactShadows ref={shadow} position={[0,-1.45,0]} opacity={.4} scale={7} blur={2.5} far={4} color="#3a0a0a" resolution={capture?512:light?128:256} frames={1}/>
      <CanvasLifecycle active={active} onReady={onReady} onFailure={onFailure}/>
    </>}
    <OrbitControls ref={controls} enableZoom={false} enablePan={false} enableDamping dampingFactor={.08}
      minAzimuthAngle={-.7} maxAzimuthAngle={.7} minPolarAngle={Math.PI/2-.08} maxPolarAngle={Math.PI/2-.08}
      target={[0,0,0]} enabled={active&&!capture} makeDefault/>
  </>;
}
export default function EmberCanvas(props:Props){
  return <Canvas frameloop={props.capture?"always":"never"} dpr={props.capture||props.light?1:[1,1.5]}
    camera={{fov:36,position:[0,.48,6],near:.1,far:30}}
    gl={{antialias:true,alpha:true,powerPreference:"high-performance",preserveDrawingBuffer:props.capture===true}}
    onCreated={({gl})=>{gl.setClearColor(new Color("#2a0b12"),0);gl.outputColorSpace=SRGBColorSpace;}}>
    <Scene {...props}/>
  </Canvas>;
}
