import {useMemo,useState} from 'react';
import {GitCompareArrows,Camera} from 'lucide-react';
import {ResponsiveContainer,LineChart,Line,XAxis,YAxis,CartesianGrid,Tooltip,Legend} from 'recharts';
import {simulate,type Tune,type Vehicle} from './engine';
import {presets} from './presets';
export function ComparisonPanel({vehicle,tune}:{vehicle:Vehicle;tune:Tune}){
  const [reference,setReference]=useState('Original');
  const [capture,setCapture]=useState<{id:string;tune:Tune}|null>(null);
  const [metric,setMetric]=useState<'hp'|'torque'>('hp');
  const hasCapture=capture?.id===vehicle.id;
  const effective=reference==='Captured'&&!hasCapture?'Original':reference;
  const baseline=effective==='Captured'&&capture?capture.tune:presets[effective];
  const a=useMemo(()=>simulate(vehicle,baseline),[vehicle,baseline]);const b=useMemo(()=>simulate(vehicle,tune),[vehicle,tune]);
  const data=b.curve.map((p,i)=>({rpm:p.rpm,reference:a.curve[i][metric],current:p[metric]}));
  const rows=[{name:'Peak power (hp)',a:a.hp,b:b.hp,digits:0},{name:'Peak torque (Nm)',a:a.torque,b:b.torque,digits:0},{name:'0–100 km/h (s)',a:a.zeroToHundred,b:b.zeroToHundred,digits:2},{name:'Reliability index',a:a.reliability,b:b.reliability,digits:0}];
  const unit=metric==='hp'?'hp':'Nm';
  return <section id="comparison" className="panel analysis-panel"><div className="panel-title"><GitCompareArrows size={18}/> BUILD COMPARISON</div><p className="analysis-description">Compare the current calibration with a preset or capture the current build before making changes. Both curves use the same local model.</p>
    <div className="analysis-controls"><label htmlFor="comparison-reference">Reference</label><select id="comparison-reference" value={effective} onChange={e=>setReference(e.target.value)}>{Object.keys(presets).map(name=><option key={name}>{name}</option>)}{hasCapture&&<option value="Captured">Captured build</option>}</select><button className="ghost" type="button" onClick={()=>{setCapture({id:vehicle.id,tune:{...tune}});setReference('Captured');}}><Camera size={16}/> Capture current</button></div>
    <div className="analysis-tabs"><button type="button" aria-pressed={metric==='hp'} onClick={()=>setMetric('hp')}>Power</button><button type="button" aria-pressed={metric==='torque'} onClick={()=>setMetric('torque')}>Torque</button></div>
    <div className="analysis-chart"><ResponsiveContainer width="100%" height="100%"><LineChart data={data} margin={{top:10,right:16,left:0,bottom:0}}><CartesianGrid stroke="#293343" strokeDasharray="3 3"/><XAxis dataKey="rpm" tick={{fill:'#a2acbb',fontSize:11}}/><YAxis unit={' '+unit} width={65} tick={{fill:'#a2acbb',fontSize:11}}/><Tooltip contentStyle={{background:'#141e2a',border:'1px solid #354151'}} labelFormatter={v=>v+' RPM'}/><Legend/><Line dataKey="reference" name={effective} stroke="#8ca0b8" dot={false} strokeDasharray="5 4" isAnimationActive={false}/><Line dataKey="current" name="Current build" stroke="#ff8050" dot={false} strokeWidth={3} isAnimationActive={false}/></LineChart></ResponsiveContainer></div>
    <div className="comparison-scroll"><table className="comparison-table"><thead><tr><th>Metric</th><th>Reference</th><th>Current</th><th>Delta</th></tr></thead><tbody>{rows.map(r=><tr key={r.name}><th scope="row">{r.name}</th><td>{r.a.toFixed(r.digits)}</td><td>{r.b.toFixed(r.digits)}</td><td className="delta">{r.b-r.a>0?'+':''}{(r.b-r.a).toFixed(r.digits)}</td></tr>)}</tbody></table></div>
    <p className="analysis-note">Captured reference is temporary and limited to its vehicle. Save named builds in Garage for persistence.</p></section>;
}
