import {useEffect,useMemo,useState} from 'react';
import {Activity,Play,Pause} from 'lucide-react';
import {ResponsiveContainer,LineChart,Line,XAxis,YAxis,CartesianGrid,Tooltip,Legend,ReferenceLine} from 'recharts';
import {telemetrySweep,telemetrySummary} from './telemetry';
import type {Vehicle,Tune} from './engine';
const modes={thermal:{label:'Temperatures',unit:'°C',series:[{key:'coolantTemp',name:'Coolant',color:'#ff8050'},{key:'intakeTemp',name:'Intake',color:'#62c6e8'}]},afr:{label:'Air / fuel ratio',unit:':1',series:[{key:'afr',name:'Gasoline AFR',color:'#fbbf65'}]},boost:{label:'Boost',unit:'bar',series:[{key:'boost',name:'Additional boost',color:'#62c6e8'}]},stress:{label:'Stress',unit:'/100',series:[{key:'stress',name:'Stress index',color:'#ff8050'}]}} as const;
type Mode=keyof typeof modes;
export function TelemetryPanel({vehicle,tune}:{vehicle:Vehicle;tune:Tune}){
  const points=useMemo(()=>telemetrySweep(vehicle,tune),[vehicle,tune]);
  const summary=useMemo(()=>telemetrySummary(points),[points]);
  const [mode,setMode]=useState<Mode>('thermal');const [sample,setSample]=useState(0);const [playing,setPlaying]=useState(false);
  useEffect(()=>{if(!playing)return;const timer=setInterval(()=>setSample(i=>Math.min(i+1,12)),650);return ()=>clearInterval(timer);},[playing]);
  useEffect(()=>{if(sample===12)setPlaying(false);},[sample]);
  const p=points[sample],m=modes[mode];
  return <section id="telemetry" className="panel analysis-panel"><div className="panel-title"><Activity size={18}/> VIRTUAL DYNO TELEMETRY</div>
    <p className="analysis-description">Replay a synthetic 12-second, full-load sweep. The curves update with your setup.</p>
    <div className="analysis-tabs">{(Object.keys(modes) as Mode[]).map(k=><button key={k} type="button" aria-pressed={mode===k} className={mode===k?'analysis-active':''} onClick={()=>setMode(k)}>{modes[k].label}</button>)}</div>
    <div className="analysis-chart"><ResponsiveContainer width="100%" height="100%"><LineChart data={points} margin={{top:10,right:12,left:0,bottom:0}}><CartesianGrid stroke="#293343" strokeDasharray="3 3"/><XAxis dataKey="seconds" tick={{fill:'#a2acbb',fontSize:11}} unit="s"/><YAxis tick={{fill:'#a2acbb',fontSize:11}} unit={m.unit} width={60} domain={mode==='stress'?[0,100]:['auto','auto']}/><Tooltip contentStyle={{background:'#141e2a',border:'1px solid #354151'}} labelFormatter={v=>v+' seconds'}/><Legend/><ReferenceLine x={sample} stroke="#fff" strokeDasharray="4 4"/>{m.series.map(s=><Line key={s.key} dataKey={s.key} name={s.name} stroke={s.color} strokeWidth={2.5} dot={false} isAnimationActive={false}/>)}</LineChart></ResponsiveContainer></div>
    <div className="analysis-controls"><button className="ghost" type="button" onClick={()=>{if(sample===12)setSample(0);setPlaying(!playing);}}>{playing?<Pause size={16}/>:<Play size={16}/>} {playing?'Pause':'Play sweep'}</button><label htmlFor="sweep-position">{sample}s · {p.rpm} RPM</label><input id="sweep-position" type="range" min={0} max={12} value={sample} onChange={e=>{setPlaying(false);setSample(Number(e.target.value));}}/></div>
    <div className="analysis-readout"><span>Power<strong>{p.hp} hp</strong></span><span>AFR<strong>{p.afr.toFixed(2)}:1</strong></span><span>Intake<strong>{p.intakeTemp} °C</strong></span><span>Coolant<strong>{p.coolantTemp} °C</strong></span><span>Boost delta<strong>{p.boost.toFixed(2)} bar</strong></span><span>Stress index<strong>{p.stress}/100</strong></span></div>
    <p className="analysis-note">Sweep peaks: intake {summary.peakIntake} °C · coolant {summary.peakCoolant} °C · stress {summary.peakStress}/100. Fictional estimates, not sensor data or a wear-life prediction.</p></section>;
}
