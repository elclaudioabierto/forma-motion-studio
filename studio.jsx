import React,{useLayoutEffect,useRef} from 'react'
import {createRoot} from 'react-dom/client'
import {Player} from '@remotion/player'
import {useCurrentFrame,useVideoConfig,spring,interpolate,Easing} from 'remotion'
import {renderDesign,designs,additions,collection} from './designs.js'
function Composition({data}){
 const frame=useCurrentFrame(),{width,height}=useVideoConfig(),ref=useRef(null)
 useLayoutEffect(()=>{renderDesign(ref.current.getContext('2d'),width,height,data,frame)},[frame,width,height,data])
 return <canvas width={width} height={height} ref={ref}/>
}
let root,last,player=React.createRef()
function preview(host,w,h,data,frame,key){
 if(!root)root=createRoot(host)
 if(key!==last){
 last=key
 root.render(<Player ref={player} component={Composition} inputProps={{data}}
 compositionWidth={w} compositionHeight={h} durationInFrames={Math.max(2,Math.ceil(data.s.duration*24)+1)}
 fps={24} initialFrame={frame} controls={false} clickToPlay={false} spaceKeyToPlayOrPause={false}
 style={{width:'100%',height:'100%',pointerEvents:'none'}}/>)
 }
 player.current?.seekTo(frame)
}
window.studio={preview,designs,renderDesign,additions,collection}

