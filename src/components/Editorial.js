import React from 'react';

export function Photo({name,alt='',wide=false}) {
 return <img className="editorial" src={'/studio/'+name+'480.webp'}
  srcSet={'/studio/'+name+'480.webp 480w, /studio/'+name+'1120.webp 1120w'}
  sizes={wide?'100vw':'(max-width: 680px) 92vw, 36vw'}
  width="480" height="300" loading="lazy" decoding="async" alt={alt}/>;
}
const pictures={EV_CHARGING:'charge',VALET:'valet',CAR_WASH:'wash',PREMIUM_SLOT:'rows'};
export function ServicePhoto({type}){
 return <div className="service-photo"><Photo name={pictures[type]||'deck'}/><small>Illustration</small></div>;
}
