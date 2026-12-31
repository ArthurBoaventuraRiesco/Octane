import {describe,it,expect} from 'vitest';
import {telemetrySweep,telemetrySummary} from '../src/telemetry';
import {vehicles,defaultTune,simulate} from '../src/engine';
const v=vehicles.find(v=>v.turbo)!;
describe('virtual telemetry',()=>{
  it('aligns a 12-second sweep with the local power curve',()=>{
    const points=telemetrySweep(v,defaultTune);
    expect(points).toHaveLength(13);expect(points[12].seconds).toBe(12);expect(points[12].rpm).toBe(v.redline);
    expect(points.map(p=>p.hp)).toEqual(simulate(v,defaultTune).curve.map(p=>p.hp));
  });
  it('responds to cooling and intercooling',()=>{
    const tune={...defaultTune,boost:1.2};
    const hot=telemetrySummary(telemetrySweep(v,tune));
    const cool=telemetrySummary(telemetrySweep(v,{...tune,cooling:90,intercooler:true}));
    expect(cool.peakIntake).toBeLessThan(hot.peakIntake);expect(cool.peakCoolant).toBeLessThan(hot.peakCoolant);
  });
  it('richens the modeled mixture as fuel correction increases',()=>{
    const stock=telemetrySummary(telemetrySweep(v,defaultTune));
    const rich=telemetrySummary(telemetrySweep(v,{...defaultTune,fuel:8}));
    expect(rich.minAfr).toBeLessThan(stock.minAfr);
  });
  it('keeps stress bounded and values finite across extreme presets',()=>{
    for(const car of vehicles)for(const fuel of [-15,15]){
      const points=telemetrySweep(car,{...defaultTune,fuel,boost:1.5,ignition:10,cooling:0});
      expect(points.every(p=>Object.values(p).every(Number.isFinite)&&p.stress>=0&&p.stress<=100&&p.afr>0)).toBe(true);
    }
  });
  it('rejects an empty summary',()=>expect(()=>telemetrySummary([])).toThrow());
});
