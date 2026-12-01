"use client";
import { Suspense, useEffect, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Html, Lightformer, MeshTransmissionMaterial, PerformanceMonitor, RoundedBox, Text } from "@react-three/drei";
import { MathUtils, NoBlending, Vector2, Vector3, type Group } from "three";
import CanvasLifecycle from "./CanvasLifecycle";
import type { LanternLensProps } from "./LanternLens";
import type { SceneRuntime } from "./types";
import styles from "./scene.module.css";
import { transparentLens } from "./transparentLens";

const font=new URL("./Sora-Medium.ttf",import.meta.url).href;
type Props=LanternLensProps & SceneRuntime;
function Scene(props:Props){
  const {gl,camera,size,viewport}=useThree();
  const lens=useRef<Group>(null),pointer=useRef(new Vector2()),inside=useRef(false),time=useRef(0);
  const [textReady,setTextReady]=useState(false);
  const clear=props.backdrop==="none";
  const query=clear?props.query:props.query.slice(0,90);
  const textViewport=viewport.getCurrentViewport(camera,new Vector3(0,0,-.72));
  const lensViewport=viewport.getCurrentViewport(camera,new Vector3(0,0,.2));
  const pixel=textViewport.height/size.height;
  const textAlign=props.textAlign??"center";
  const textX=(props.textOffsetX??0)*pixel+(textAlign==="left"?-textViewport.width/2:textAlign==="right"?textViewport.width/2:0);
  const fontSize=props.fontSize===undefined?.28:props.fontSize*pixel;
  const textInfo=useRef<{caretPositions:Float32Array;parameters:{text:string}}|null>(null);
  const words=query.split(/\s+/).filter(Boolean);
  const wordIndex=MathUtils.clamp(props.activeWord??Math.max(0,words.length-1),0,Math.max(0,words.length-1));
  const chars=words.slice(0,wordIndex).join(" ").length+(wordIndex?1:0)+(words[wordIndex]?.length??0)/2;
  const width=Math.min(6.5,Math.max(2.8,props.query.length*.13));
  const readingX=props.query.length?MathUtils.clamp((chars/props.query.length-.5)*width,-3,3):0;
  useEffect(()=>{
    const move=(event:PointerEvent)=>{
      if(!props.active)return;
      const r=gl.domElement.getBoundingClientRect();
      inside.current=event.clientX>=r.left&&event.clientX<=r.right&&event.clientY>=r.top&&event.clientY<=r.bottom;
      if(inside.current)pointer.current.set((event.clientX-r.left)/r.width*2-1,1-(event.clientY-r.top)/r.height*2);
    };
    const leave=()=>{inside.current=false;};
    window.addEventListener("pointermove",move,{passive:true});window.addEventListener("blur",leave);
    return()=>{window.removeEventListener("pointermove",move);window.removeEventListener("blur",leave);};
  },[gl,props.active]);
  useFrame((_,delta)=>{
    if(!props.active||!lens.current)return;
    // Text layout can finish after a suspended/unmounted scene. Publish
    // readiness only from a mounted frame, not its asynchronous callback.
    if(!textReady&&textInfo.current)setTextReady(true);
    const dt=Math.min(delta,.05);time.current+=dt;
    let targetX=readingX;
    if(clear&&textInfo.current?.parameters.text===query){
      const matches=[...query.matchAll(/\S+/g)];
      const word=matches[wordIndex];
      const carets=textInfo.current.caretPositions;
      if(word&&carets){
        const start=word.index*4,end=(word.index+word[0].length-1)*4;
        targetX=(textX+(carets[start]+carets[end+1])/2)*lensViewport.width/textViewport.width;
      }else targetX=textX*lensViewport.width/textViewport.width;
      targetX=MathUtils.clamp(targetX,-lensViewport.width/2+.7,lensViewport.width/2-.7);
    }
    const x=inside.current?pointer.current.x*(clear?lensViewport.width/2:3.2):targetX;
    const y=inside.current?pointer.current.y*.35:0;
    lens.current.position.x=MathUtils.damp(lens.current.position.x,x,7,dt);
    lens.current.position.y=MathUtils.damp(lens.current.position.y,y,7,dt);
    lens.current.rotation.y=MathUtils.damp(lens.current.rotation.y,inside.current?pointer.current.x*.08:.06,7,dt);
    const wrapper=gl.domElement.closest('[data-r2-scene]') as HTMLElement|null;
    if(wrapper){wrapper.dataset.time=time.current.toFixed(2);wrapper.dataset.lensX=lens.current.position.x.toFixed(3);wrapper.dataset.triangles=String(gl.info.render.triangles);}
  });
  return <>
    <ambientLight intensity={.5}/>
    <directionalLight position={[-3,4,4]} intensity={3} color="#e8edff"/>
    <Environment frames={1} resolution={128} environmentIntensity={.5}>
      <Lightformer intensity={4} scale={[2,4,1]} position={[-3,2,3]} target={[0,0,0]} color="#e8edff"/>
      <Lightformer intensity={3} scale={[1,3,1]} position={[3,-1,2]} target={[0,0,0]} color="#ffb15c"/>
    </Environment>
    {!clear&&<RoundedBox position={[0,0,-.8]} args={[8.4,1.3,.08]} radius={.16} smoothness={3}><meshBasicMaterial color="#141a4d"/></RoundedBox>}
    <Text font={font} fontSize={fontSize} maxWidth={clear?undefined:7.7} whiteSpace={clear?"nowrap":"normal"}
      anchorX={textAlign} anchorY="middle" color={props.textColor??"#e8edff"} position={[textX,0,-.72]}
      onSync={(text)=>{textInfo.current=text.textRenderInfo;}}>
      {query}
      {clear&&<meshBasicMaterial color={props.textColor??"#e8edff"} toneMapped={false}/>}
    </Text>
    <group ref={lens} position={[0,0,.2]}>
      <mesh><torusGeometry args={[.62,.045,16,80]}/><meshPhysicalMaterial color="#11172e" metalness={.65} roughness={.18} clearcoat={1}/></mesh>
      <mesh scale={[1,1,.24]} renderOrder={clear?1:0}><sphereGeometry args={[.59,48,28]}/>
        <MeshTransmissionMaterial key={clear?"clear":"slab"} ref={clear?transparentLens:undefined}
          transparent={clear} blending={clear?NoBlending:undefined} premultipliedAlpha={clear} toneMapped={!clear}
          transmission={1} ior={1.6} thickness={.35} roughness={.025} chromaticAberration={.06} samples={props.light?4:6} resolution={props.light?512:1024}/>
      </mesh>
      <group rotation={[0,0,-.65]} position={[.4,-.5,0]}>
        <mesh position={[0,-.27,0]}><capsuleGeometry args={[.065,.53,6,20]}/><meshPhysicalMaterial color="#070a1f" metalness={.5} roughness={.22} clearcoat={1}/></mesh>
        <mesh><capsuleGeometry args={[.05,.12,6,16]}/><meshStandardMaterial color="#8fa4ff" metalness={.8} roughness={.2}/></mesh>
      </group>
      {!!props.reading && <Html center position={[0,.83,0]} zIndexRange={[3,2]} style={{pointerEvents:"none"}}><span className={styles.tooltip}>{props.reading}</span></Html>}
    </group>
    {textReady&&<CanvasLifecycle {...props}/>}
  </>;
}
export default function LensCanvas(props:Props){
  return <Canvas style={{pointerEvents:"none"}} frameloop={props.active?"always":"demand"} dpr={props.light?1:[1,1.5]}
    camera={{fov:30,position:[0,0,6],near:.1,far:20}} gl={{antialias:true,alpha:true,powerPreference:"high-performance"}}>
    <PerformanceMonitor bounds={()=>[48,59]} onDecline={props.onDecline}/>
    <Suspense fallback={null}><Scene {...props}/></Suspense>
  </Canvas>;
}
