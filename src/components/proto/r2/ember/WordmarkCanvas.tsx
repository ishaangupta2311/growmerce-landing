"use client";
import { Suspense, useCallback, useEffect, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Center, Environment, Lightformer, MeshTransmissionMaterial, Text3D } from "@react-three/drei";
import { MathUtils, Vector2, type Group } from "three";
import CanvasLifecycle from "../lantern/CanvasLifecycle";
import type { SceneRuntime } from "../lantern/types";
import type { EmberWordmarkProps } from "./EmberWordmark";
import font from "./Archivo-ExtraBold.typeface.json";
import useWordmarkBackground from "./useWordmarkBackground";

/** Test read-outs on the scene wrapper (data-progress, data-time, ...) only
    with ?qa in the URL: otherwise they were DOM writes on every frame. */
const QA=typeof window!=="undefined"&&new URLSearchParams(window.location.search).has("qa");
type Props=EmberWordmarkProps & SceneRuntime;
function Scene({active,light,scrollProgress,onReady,onFailure}:Props){
  const {gl,viewport,invalidate}=useThree();const node=useRef<Group>(null),pointer=useRef(new Vector2()),motion=useRef({time:0,progress:0});
  const background=useWordmarkBackground();
  const bounds=useRef({width:1,height:1,depth:0});
  const measure=useCallback((size:{width:number;height:number;depth:number})=>{bounds.current=size;},[]);
  useEffect(()=>{
    const move=(event:PointerEvent)=>{
      if(!active)return;const r=gl.domElement.getBoundingClientRect();
      if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom){pointer.current.set(0,0);return;}
      pointer.current.set((event.clientX-r.left)/r.width*2-1,1-(event.clientY-r.top)/r.height*2);
      invalidate();
    };
    // The page writes scrollProgress on scroll; draw a frame so the word follows it.
    const scroll=()=>{if(active)invalidate();};
    if(active)invalidate();
    window.addEventListener("pointermove",move,{passive:true});window.addEventListener("scroll",scroll,{passive:true});
    return()=>{window.removeEventListener("pointermove",move);window.removeEventListener("scroll",scroll);};
  },[active,gl,invalidate]);
  useFrame((_,delta)=>{
    if(!active||!node.current)return;
    const dt=Math.min(delta,.05),m=motion.current,raw=scrollProgress?.current??0;m.time+=dt;
    m.progress=MathUtils.damp(m.progress,Number.isFinite(raw)?MathUtils.clamp(raw,0,1):0,6,dt);
    node.current.rotation.y=MathUtils.damp(node.current.rotation.y,pointer.current.x*.07,6,dt);
    node.current.rotation.x=MathUtils.damp(node.current.rotation.x,-pointer.current.y*.04,6,dt);
    // Fit the measured glyphs, including their depth, with room for parallax.
    const fit=Math.min(1,viewport.width*.88/(bounds.current.width+bounds.current.depth),viewport.height*.8/(bounds.current.height+bounds.current.depth));
    node.current.scale.setScalar(fit*(1-m.progress*.035));
    node.current.position.x=0;
    // The word is still unless the pointer or scroll moves it: keep drawing only
    // while the damped values are still settling, then let the GPU rest.
    const settling=Math.abs(node.current.rotation.y-pointer.current.x*.07)>1e-4||Math.abs(node.current.rotation.x+pointer.current.y*.04)>1e-4||Math.abs(m.progress-(Number.isFinite(raw)?MathUtils.clamp(raw,0,1):0))>1e-4;
    if(settling)invalidate();
    const wrapper=QA&&gl.domElement.closest('[data-r2-scene]') as HTMLElement|null;
    if(wrapper){wrapper.dataset.time=m.time.toFixed(2);wrapper.dataset.progress=m.progress.toFixed(3);wrapper.dataset.triangles=String(gl.info.render.triangles);}
  });
  return <>
    <ambientLight intensity={.4} color="#ffe3c8"/>
    <Environment frames={1} resolution={128} environmentIntensity={.65}>
      <Lightformer intensity={4} color="#fff3de" position={[3,4,4]} scale={[6,3,1]} target={[0,0,0]}/>
      <Lightformer intensity={3} color="#ff7a33" position={[-5,-1,2]} scale={[1,5,1]} target={[0,0,0]}/>
      <Lightformer intensity={5} color="#fff3de" position={[0,0,5]} scale={[20,7,1]} target={[0,0,0]}/>
    </Environment>
    <group ref={node} visible={!!background}><Center onCentered={measure}>
      <Text3D font={font} size={1.4} height={.25} bevelEnabled bevelSize={.035} bevelThickness={.04} bevelSegments={5} curveSegments={12}>
        GROWSEARCH
        <MeshTransmissionMaterial buffer={background} transmission={1} thickness={.6} roughness={.025} anisotropicBlur={0} ior={1.45} chromaticAberration={.005} color="#fff6ec" toneMapped={false} samples={light?4:6}/>
      </Text3D>
    </Center></group>
    <CanvasLifecycle active={active} onReady={onReady} onFailure={onFailure}/>
  </>;
}
export default function WordmarkCanvas(props:Props){
  // Rendered on demand: a frame is drawn only when the pointer, scroll, size or
  // background changes, not 60 times a second while the word sits still.
  // (No PerformanceMonitor: with on-demand frames it would read idle as slow.)
  return <Canvas style={{pointerEvents:"none"}} frameloop="demand" dpr={[1,2]}
    camera={{fov:32,position:[0,.1,8],near:.1,far:30}} gl={{antialias:true,alpha:true,powerPreference:"high-performance"}}>
    <Suspense fallback={null}><Scene {...props}/></Suspense>
  </Canvas>;
}
