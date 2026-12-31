import {useEffect,useMemo,useState} from 'react';
import {simulate,type Vehicle,type Tune,type Result} from './engine';

/** Local calculations are immediate; a matching API response replaces them when available. */
export function useSimulation(vehicle:Vehicle,tune:Tune){
  const local=useMemo(()=>simulate(vehicle,tune),[vehicle,tune]);
  const key=JSON.stringify({vehicleId:vehicle.id,tune});
  const [remote,setRemote]=useState<{key:string;result:Result}|null>(null);
  useEffect(()=>{
    const controller=new AbortController();
    const debounce=setTimeout(async()=>{
      try {
        const response=await fetch('/api/v1/simulations',{method:'POST',headers:{'Content-Type':'application/json'},body:key,signal:controller.signal});
        if(!response.ok) throw new Error('API unavailable');
        const result:Result=await response.json();
        if(!controller.signal.aborted && typeof result.hp==='number' && Array.isArray(result.curve) && result.curve.length===13 && Array.isArray(result.warnings)) setRemote({key,result});
      } catch { /* Offline mode remains immediately usable. */ }
    },180);
    return ()=>{clearTimeout(debounce);controller.abort();};
  },[key]);
  const matching=remote?.key===key?remote.result:null;
  return {result:matching??local,source:matching?'backend':'local'} as const;
}
