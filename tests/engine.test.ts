import {describe,it,expect} from 'vitest';
import {defaultTune,simulate,vehicles} from '../src/engine';
import {presets} from '../src/presets';
const golf=vehicles[0];
describe('performance simulation',()=>{
 it('returns factory power at default tune',()=>expect(simulate(golf,defaultTune).hp).toBe(golf.baseHp));
 it('stage 2 raises estimated power',()=>expect(simulate(golf,presets['Stage 2']).hp).toBeGreaterThan(golf.baseHp));
 it('ignores boost on naturally aspirated engines',()=>{const car=vehicles[3];expect(simulate(car,{...defaultTune,boost:1}).hp).toBe(simulate(car,defaultTune).hp);});
 it('produces a complete dyno curve',()=>expect(simulate(golf,defaultTune).curve).toHaveLength(13));
 it('warns about aggressive setups',()=>expect(simulate(golf,{...defaultTune,boost:1.5,ignition:10}).warnings.length).toBeGreaterThan(0));
 it('keeps reliability in range',()=>expect(simulate(golf,{...defaultTune,boost:1.5,ignition:10}).reliability).toBeGreaterThanOrEqual(5));
});

for (const vehicle of vehicles) {
 it('matches stock peaks for '+vehicle.id,()=>{
  const result=simulate(vehicle,defaultTune);
  expect(Math.max(...result.curve.map(p=>p.hp))).toBe(result.hp);
  expect(result.hp).toBe(vehicle.baseHp);
  expect(Math.max(...result.curve.map(p=>p.torque))).toBe(vehicle.baseTorque);
 });
}
