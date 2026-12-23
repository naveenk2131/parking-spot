import React,{useState,useRef,useEffect} from 'react';

// Orthographic projection of the deck. SVG keeps the geometry crisp at any scale.
function Deck({angle,selected}) {
 const c=Math.cos(angle), s=Math.sin(angle);
 const point=([x,y,z=0])=>[330+34*(x*c-y*s),238+21*(x*s+y*c)-30*z];
 const face=(fill,...vertices)=><polygon fill={fill} points={vertices.map(point).join(' ')}/>;
 function box(x,y,z,w,d,h,top,right='#617982',front='#384e59'){
  const a=[x,y,z+h],b=[x+w,y,z+h],m=[x+w,y+d,z+h],n=[x,y+d,z+h];
  return <g>{face(right,b,m,[x+w,y+d,z],[x+w,y,z])}{face(front,m,n,[x,y+d,z],[x+w,y+d,z])}{face(top,a,b,m,n)}</g>
 }
 function car(x,paint,side){
  const p=(a,b,h)=>[x+a,b,h];
  return <g>
   {face('#07181faa',p(-1,-3,0),p(1.28,-3,0),p(1.28,1.65,0),p(-1,1.65,0))}
   {[-2.45,.5].map(y=><g key={y}>{box(x+.66,y,0,.34,.68,.56,'#263743','#0a1a21','#101e25')}{box(x-.94,y,0,.34,.68,.56,'#263743','#0a1a21','#101e25')}<circle cx={point(p(1,y+.34,.28))[0]} cy={point(p(1,y+.34,.28))[1]} r="5" fill="#aec0c4"/></g>)}
   {box(x-.97,-3.1,.29,1.94,4.35,.63,paint,side,side)}
   {face('#183747',p(.97,-2.96,.92),p(.97,.44,.92),p(.8,-.28,1.55),p(.8,-2.28,1.55))}
   {face('url(#glass)',p(-.95,.44,.92),p(.96,.44,.92),p(.8,-.28,1.55),p(-.8,-.28,1.55))}
   {face(paint,p(-.8,-2.28,1.55),p(.8,-2.28,1.55),p(.8,-.28,1.55),p(-.8,-.28,1.55))}
   {box(x-.55,-2.15,1.55,1.1,1.23,.01,'#274654')}
   {box(x-.91,1.25,.66,1.82,.02,.14,'white','#ffe6b3','#fff8d5')}
   {box(x-.55,1.26,.43,1.1,.02,.32,'#1b343e','#111','#152a33')}
   {box(x-.24,1.29,.48,.48,.02,.13,'white','white','#edf2ee')}
  </g>
 }
 function tree(x,y,h){
  const [u,v]=point([x,y,h]);
  return <g>{box(x-.1,y-.1,0,.2,.2,h,'#72584a')}<ellipse cx={u} cy={v} rx="23" ry="37" fill="url(#leaves)"/></g>
 }
 const [u,v]=point([selected,-.9,0]);
 return <svg viewBox="0 0 660 460" aria-hidden="true">
  <defs>
   <linearGradient id="glass" x2="1" y2="1"><stop stopColor="#72929f"/><stop offset="1" stopColor="#102e3d"/></linearGradient>
   <radialGradient id="leaves" cx=".28" cy=".2" r=".83"><stop stopColor="#b7df94"/><stop offset=".6" stopColor="#57a87b"/><stop offset="1" stopColor="#176151"/></radialGradient>
  </defs>
  {box(-7,-4.8,-.7,14,9.6,.7,'#263344','#182c38','#0c2531')}
  {box(-7,-4.8,0,14,1,.28,'#b5c8c4')}
  {box(-7,-3.8,0,1,8.6,.22,'#c3d4d1')}
  {[-5.8,-4.3,4.6,5.95].map((x,i)=><g key={x}>{tree(x,-4.26,1.9+i%2*.58)}</g>)}
  {[-6,-3,0,3,6].map(x=><g key={x}>{box(x,-3.8,0,.065,5.65,.01,'#dce9eb')}</g>)}
  {[-4.5,-1.5,1.5,4.5].map(x=><g key={x}>
   {x===selected&&box(x-1.36,-3.67,0,2.78,5.41,.025,'#c2fc68','#76e2c4','#76e2c4')}
   {box(x-.82,-3.56,.03,1.64,.22,.15,'#ffcc74','#cc813b','#b77938')}
   {Math.abs(x)>2&&car(x,x<0?'#f7f7ee':'#497bff',x<0?'#b4c5c9':'#2346ab')}
  </g>)}
  {Array.from({length:8},(_,i)=><g key={i}>{box(-5+i*1.5,4.23,0,.87,.075,.01,'#ffcd7e')}</g>)}
  {face('#e3efef',[-2,3], [.6,3],[.6,2.6],[1.9,3.15],[.6,3.7],[.6,3.3],[-2,3.3])}
  {tree(-6.45,3.4,2.1)}
  {Array.from({length:6},(_,i)=><g key={i}>{box(-5.9+i*.29,2.1,0,.16,1.87,.015,'#d5dce6')}</g>)}
  {[4,5.2,6.4].map(x=><g key={x}>{box(x,4.45,0,.21,.21,.72,'#fecd4b','#bf8614','#ffbf38')}{box(x,4.45,.42,.22,.22,.13,'#fff','#fff','#fff')}</g>)}
  <ellipse className="bay-pulse" cx={u} cy={v} rx="32" ry="17" stroke="#163727" strokeWidth="2" fill="none"/>
  <g transform={`translate(${u},${v})`}>
   <ellipse rx="20" ry="11" fill="#0b795f" opacity=".38"/>
   <path d="M0 0V-95" stroke="white" strokeWidth="3"/>
   <circle r="6" fill="#123c40" stroke="white" strokeWidth="3"/>
   <g className="pin-label"><rect x="-48" y="-129" width="96" height="48" rx="14" fill="white"/>
   <text y="-96" textAnchor="middle" fontSize="25" fontWeight="700" fill="#103b38">{selected<0?'A12':'A13'}</text></g>
  </g>
 </svg>
}
export default function BayScene(){
 const [angle,rotate]=useState(.56),[bay,select]=useState(-1.5);
 const frame=useRef(null);
 const view=useRef(0);
 const drag=useRef(null);
 function orbit(event){
  if(!drag.current)return;
  const {x,start}=drag.current;
  rotate(Math.min(1.02,Math.max(.19,start+(event.clientX-x)*.004)));
 }
 useEffect(()=>()=>window.cancelAnimationFrame?.(frame.current),[]);
 function turn(){
  const angles=[.56,.31,.87];
  view.current=(view.current+1)%angles.length;
  const target=angles[view.current];
  window.cancelAnimationFrame?.(frame.current);
  if(!window.requestAnimationFrame || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches){
   rotate(target);
   return;
  }
  const start=performance.now();
  function step(now){
   const fraction=Math.min(1,Math.max(0,(now-start)/360));
   rotate(angle+(target-angle)*(1-Math.pow(1-fraction,3)));
   if(fraction<1)frame.current=window.requestAnimationFrame(step);
  }
  frame.current=window.requestAnimationFrame(step);
 }
 return <figure className="bay-scene">
  <div className="orbit" onPointerDown={e=>{
   window.cancelAnimationFrame?.(frame.current);
   drag.current={x:e.clientX,start:angle};
   e.currentTarget.setPointerCapture(e.pointerId);
  }} onPointerMove={orbit} onLostPointerCapture={()=>{drag.current=null}}>
   <Deck angle={angle} selected={bay}/>
  </div>
  <figcaption><span>Preview bay</span>
   {[-1.5,1.5].map(x=><button key={x} aria-pressed={bay===x} onClick={()=>select(x)}>{x<0?'A12':'A13'}</button>)}
   <button aria-label="Rotate parking model" title="Rotate view" onClick={turn}><i className="bi bi-arrow-repeat"/></button>
  </figcaption>
 </figure>
}
