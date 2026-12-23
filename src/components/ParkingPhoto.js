import {Photo} from './Editorial';
import React,{useState,useEffect} from 'react';
export function ParkingPhoto({lot,className=''}) {
 const image=lot.images?.find(s=>typeof s==='string'&&(/^https:\/\//.test(s)||s.startsWith('/images/')));
 const [failed,setFailed]=useState(false);
 useEffect(()=>setFailed(false),[image]);
 return <div className={'parking-photo '+className}>
  {image&&!failed?<img src={image} alt={'Parking facility: '+lot.name} loading="lazy" onError={()=>setFailed(true)}/>:<div className="parking-photo-empty"><Photo name="deck"/><span>Illustration · No facility photo</span></div>}
 </div>;
}
