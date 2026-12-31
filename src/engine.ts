/** All figures are educational estimates, not validated ECU calibrations. */
export type Vehicle = {id:string; name:string; engine:string; baseHp:number; baseTorque:number; redline:number; turbo:boolean; mass:number};
export type Tune = {boost:number; fuel:number; ignition:number; cooling:number; intake:boolean; exhaust:boolean; intercooler:boolean};
export const vehicles:Vehicle[] = [
{id:'golf',name:'Volkswagen Golf GTI',engine:'2.0 TSI EA888',baseHp:230,baseTorque:350,redline:6500,turbo:true,mass:1370},
{id:'civic',name:'Honda Civic Si',engine:'1.5 VTEC Turbo',baseHp:200,baseTorque:260,redline:6500,turbo:true,mass:1330},
{id:'supra',name:'Toyota Supra GR',engine:'3.0 B58',baseHp:382,baseTorque:500,redline:7000,turbo:true,mass:1540},
{id:'corolla',name:'Toyota Corolla 2.0',engine:'2.0 Dynamic Force',baseHp:169,baseTorque:205,redline:6600,turbo:false,mass:1375}
];
export const defaultTune:Tune={boost:0,fuel:0,ignition:0,cooling:50,intake:false,exhaust:false,intercooler:false};
export type Point={rpm:number;hp:number;torque:number};
export type Result={hp:number;torque:number;gain:number;zeroToHundred:number;reliability:number;risk:string;curve:Point[];warnings:string[]};
export function simulate(v:Vehicle,t:Tune):Result{
 const boost=v.turbo?Math.max(0,t.boost):0;
 const thermalRisk=Math.max(0,boost-0.6)*(t.intercooler?8:22)+Math.max(0,t.ignition-3)*4+Math.max(0,Math.abs(t.fuel)-8)*1.6;
 const fuelFactor=1-Math.min(0.18,Math.abs(t.fuel-(boost*2))*0.007);
 const gain=1+boost*(v.turbo?0.32:0)+(t.intake?0.025:0)+(t.exhaust?0.035:0)+(t.intercooler&&boost>0.3?0.02:0)+t.ignition*0.004;
 const reliability=Math.max(5,Math.min(100,Math.round(98-thermalRisk-Math.max(0,boost-0.8)*18+(t.cooling-50)*0.13)));
 const requestedHp=Math.round(v.baseHp*gain*fuelFactor*(reliability<35?0.9:1));
 const requestedTorque=Math.round(v.baseTorque*(1+(gain-1)*1.08)*fuelFactor);
 const hpFactor=7121; // mechanical hp from torque (Nm) and RPM
 const endTorque=Math.min(requestedTorque,requestedHp*hpFactor/v.redline);
 const curve=Array.from({length:13},(_,i)=>{
   const rpm=Math.round(1500+i*(v.redline-1500)/12);
   const shape=i<=5?requestedTorque*(0.55+0.45*i/5):requestedTorque+(endTorque-requestedTorque)*(i-5)/7;
   const tq=Math.min(shape,requestedHp*hpFactor/rpm);
   return {rpm,torque:Math.round(tq),hp:Math.round(tq*rpm/hpFactor)};
 });
 const hp=Math.max(...curve.map(p=>p.hp));
 const torque=Math.max(...curve.map(p=>p.torque));
 const warnings:string[]=[];
 if(!v.turbo&&t.boost>0)warnings.push('Ajuste de pressão ignorado: este motor é aspirado.');
 if(boost>0.7&&!t.intercooler)warnings.push('Temperatura de admissão elevada: considere um intercooler.');
 if(Math.abs(t.fuel)>10)warnings.push('Mistura distante do ponto de referência: potência e confiabilidade podem cair.');
 if(t.ignition>5)warnings.push('Avanço excessivo pode elevar risco de detonação.');
 if(reliability<60)warnings.push('Confiabilidade simulada baixa.');
 return {hp,torque,gain:Math.round((hp/v.baseHp-1)*100),zeroToHundred:Math.round(100*Math.max(2.5,6.8*Math.sqrt(v.mass/1370)*Math.sqrt(230/hp)))/100,reliability,risk:reliability>=80?'Baixo':reliability>=60?'Moderado':'Alto',curve,warnings};
}
