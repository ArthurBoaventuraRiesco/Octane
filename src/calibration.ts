import type {Tune, Vehicle} from './engine';

export const loads = [20, 40, 60, 80, 100] as const;
export type MapChannel = 'fuel' | 'ignition' | 'boost';
export type CalibrationCell = {rpm:number; load:number; fuel:number; ignition:number; boost:number};
export const channels: Record<MapChannel,{name:string; unit:string; min:number; max:number}> = {
  fuel: {name:'Fuel correction',unit:'%',min:-15,max:15},
  ignition: {name:'Ignition correction',unit:'°',min:0,max:10},
  boost: {name:'Additional boost',unit:'bar',min:0,max:1.5}
};
const clamp = (n:number, low:number, high:number) => Math.min(high, Math.max(low,n));
const round = (n:number) => Math.round(n*100)/100;

// Synthetic correction maps, not absolute ECU targets or real calibration tables.
export function calibrationAt(vehicle:Vehicle,tune:Tune,rpm:number,load:number):CalibrationCell {
  const demand=clamp(load/100,0,1);
  const speed=clamp((rpm-1500)/(vehicle.redline-1500),0,1);
  const spool=clamp(speed*3,0,1)*(1-0.25*speed**4);
  return {rpm,load,
    fuel:round(clamp(tune.fuel,-15,15)*demand*(0.65+0.35*speed)),
    ignition:round(clamp(tune.ignition,0,10)*demand*(1-0.3*speed)),
    boost:vehicle.turbo?round(clamp(tune.boost,0,1.5)*demand*spool):0};
}

export function calibrationMap(vehicle:Vehicle,tune:Tune):CalibrationCell[][] {
  const rpm=Array.from({length:8},(_,i)=>Math.round(1500+(vehicle.redline-1500)*i/7));
  return loads.map(load=>rpm.map(r=>calibrationAt(vehicle,tune,r,load)));
}
