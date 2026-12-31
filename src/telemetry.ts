import {simulate,type Tune,type Vehicle} from './engine';
import {calibrationAt} from './calibration';

export type TelemetryPoint = {seconds:number;rpm:number;hp:number;torque:number;boost:number;afr:number;intakeTemp:number;coolantTemp:number;stress:number};
const clamp=(n:number,min:number,max:number)=>Math.max(min,Math.min(max,n));
const round=(n:number,d=1)=>Math.round(n*10**d)/10**d;

// A virtual 12-second dyno sweep, using simplified thermal inertia and gasoline AFR only.
// The output is educational, never a measurement or a calibration recommendation.
export function telemetrySweep(vehicle:Vehicle,tune:Tune):TelemetryPoint[] {
  const curve=simulate(vehicle,tune).curve;
  let intake=30, coolant=85;
  return curve.map((point,seconds)=>{
    const c=calibrationAt(vehicle,tune,point.rpm,100);
    const speed=(point.rpm-1500)/(vehicle.redline-1500);
    const fuel=1+c.fuel/100;
    const afr=round(14.7*(0.98-0.10*speed)/fuel,2);
    const targetIntake=30+23*c.boost*(tune.intercooler?0.45:1)+8*speed;
    const targetCoolant=85+13*speed+15*c.boost+Math.max(0,c.ignition-3)*1.6-(tune.cooling-50)*0.15;
    if(seconds>0){intake+=(targetIntake-intake)*0.28;coolant+=(targetCoolant-coolant)*0.20;}
    const stress=clamp(12+speed*20+c.boost*24+Math.max(0,afr-14)*10+Math.max(0,coolant-95)*2+Math.max(0,c.ignition-3)*4,0,100);
    return {...point,seconds,boost:c.boost,afr,intakeTemp:round(intake),coolantTemp:round(coolant),stress:round(stress)};
  });
}

export function telemetrySummary(points:TelemetryPoint[]) {
  if(!points.length) throw new Error('A sweep requires at least one sample');
  return {peakBoost:Math.max(...points.map(p=>p.boost)),minAfr:Math.min(...points.map(p=>p.afr)),peakIntake:Math.max(...points.map(p=>p.intakeTemp)),peakCoolant:Math.max(...points.map(p=>p.coolantTemp)),peakStress:Math.max(...points.map(p=>p.stress))};
}
