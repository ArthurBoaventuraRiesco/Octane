import {describe,it,expect} from 'vitest';
import {calibrationAt,calibrationMap} from '../src/calibration';
import {vehicles,defaultTune} from '../src/engine';
const turbo=vehicles.find(v=>v.turbo)!;
const na=vehicles.find(v=>!v.turbo)!;
describe('virtual ECU maps',()=>{
  it('has five load levels and eight RPM columns including redline',()=>{
    const map=calibrationMap(turbo,defaultTune);
    expect(map).toHaveLength(5);expect(map.every(row=>row.length===8)).toBe(true);
    expect(map[0][0].rpm).toBe(1500);expect(map[4][7].rpm).toBe(turbo.redline);
  });
  it('shows zero corrections on stock configuration',()=>{
    expect(calibrationMap(turbo,defaultTune).flat().every(c=>c.fuel===0&&c.ignition===0&&c.boost===0)).toBe(true);
  });
  it('applies greater correction at higher load',()=>{
    const t={...defaultTune,boost:0.8,fuel:5,ignition:4};
    const low=calibrationAt(turbo,t,4000,20),high=calibrationAt(turbo,t,4000,100);
    expect(high.fuel).toBeGreaterThan(low.fuel);expect(high.ignition).toBeGreaterThan(low.ignition);expect(high.boost).toBeGreaterThan(low.boost);
  });
  it('ignores boost on aspirated engines',()=>expect(calibrationMap(na,{...defaultTune,boost:1.5}).flat().every(c=>c.boost===0)).toBe(true));
  it('preserves negative fuel corrections',()=>expect(calibrationAt(turbo,{...defaultTune,fuel:-5},4000,100).fuel).toBeLessThan(0));
});
