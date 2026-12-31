import {useMemo,useState} from 'react';
import {Settings2} from 'lucide-react';
import {calibrationMap,channels,type MapChannel} from './calibration';
import type {Vehicle,Tune} from './engine';

export function CalibrationPanel({vehicle,tune}:{vehicle:Vehicle;tune:Tune}) {
  const [channel,setChannel]=useState<MapChannel>('fuel');
  const [selected,setSelected]=useState([4,4]);
  const map=useMemo(()=>calibrationMap(vehicle,tune),[vehicle,tune]);
  const cell=map[selected[0]][selected[1]];
  const meta=channels[channel];
  return <section id="calibration" className="analysis-panel panel">
    <div className="panel-title"><Settings2 size={18}/> VIRTUAL ECU MAPS</div>
    <p className="analysis-description">Explore the simulated correction across RPM and engine load. Adjust the existing ECU controls to update the maps.</p>
    <div className="analysis-tabs" aria-label="Map channel">{(Object.keys(channels) as MapChannel[]).map(key=><button className={channel===key?'analysis-active':''} type="button" key={key} aria-pressed={channel===key} onClick={()=>setChannel(key)}>{channels[key].name}</button>)}</div>
    <div className="map-scroll"><table className="ecu-map"><caption>{meta.name} ({meta.unit}) · RPM →</caption><thead><tr><th scope="col">Load</th>{map[0].map(c=><th scope="col" key={c.rpm}>{c.rpm}</th>)}</tr></thead><tbody>{map.map((row,i)=><tr key={row[0].load}><th scope="row">{row[0].load}%</th>{row.map((c,j)=>{const value=c[channel];const strength=Math.abs(value)/Math.max(Math.abs(meta.min),meta.max);return <td key={c.rpm}><button type="button" aria-label={c.rpm+' RPM, '+c.load+'% load, '+value+' '+meta.unit} aria-pressed={i===selected[0]&&j===selected[1]} className="map-cell" style={{backgroundColor:value<0?'rgba(73,147,229,'+(0.10+strength*0.65)+')':'rgba(255,128,80,'+(0.08+strength*0.65)+')'}} onClick={()=>setSelected([i,j])}>{value.toFixed(channel==='boost'?2:1)}</button></td>;})}</tr>)}</tbody></table></div>
    <div className="analysis-readout"><span>Selected operating point <strong>{cell.rpm} RPM / {cell.load}%</strong></span><span>Fuel correction <strong>{cell.fuel}%</strong></span><span>Ignition correction <strong>{cell.ignition}°</strong></span><span>Additional boost <strong>{cell.boost.toFixed(2)} bar</strong></span></div>
    <p className="analysis-note">Synthetic corrections only, not real ECU tables. Naturally aspirated platforms have zero additional boost.</p>
  </section>;
}
