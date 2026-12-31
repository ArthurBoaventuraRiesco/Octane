import {useCallback, useEffect, useState} from 'react';
import {CarFront, Save, Trash2, RefreshCw} from 'lucide-react';
import {vehicles, type Vehicle, type Tune} from './engine';

type Build = {id: string; name: string; vehicleId: string; tune: Tune; createdAt: string};
const endpoint = '/api/v1/garage';
async function request<T>(path = '', options?: RequestInit): Promise<T> {
  const response = await fetch(endpoint + path, options);
  if (!response.ok) throw new Error('Garage request failed (' + response.status + ')');
  return response.status === 204 ? undefined as T : response.json();
}

export function GaragePanel({vehicle, tune, onLoad}: {vehicle: Vehicle; tune: Tune; onLoad: (id: string, tune: Tune) => void}) {
  const [builds, setBuilds] = useState<Build[]>([]);
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [confirm, setConfirm] = useState<string | null>(null);
  const refresh = useCallback(async () => {
    setLoading(true); setError('');
    try { setBuilds(await request<Build[]>()); }
    catch { setError('Garage unavailable. Start the Spring Boot API and retry.'); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { void refresh(); }, [refresh]);
  async function saveBuild() {
    if (!name.trim()) return;
    setBusy(true); setError(''); setNotice('');
    try {
      const build = await request<Build>('', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({name:name.trim(),vehicleId:vehicle.id,tune})});
      setBuilds(old => [build,...old]); setName(''); setNotice('Build saved.');
    } catch { setError('Could not save build. Check the API connection and tuning values.'); }
    finally { setBusy(false); }
  }
  async function removeBuild(id: string) {
    setBusy(true); setError(''); setNotice('');
    try { await request<void>('/'+encodeURIComponent(id),{method:'DELETE'}); setBuilds(old => old.filter(b => b.id !== id)); setNotice('Build deleted.'); }
    catch { setError('Could not delete build. Refresh the garage and retry.'); }
    finally { setBusy(false); setConfirm(null); }
  }
  return <section id="garage" className="panel garage-panel">
    <div className="garage-heading"><div className="panel-title"><CarFront size={18}/> VEHICLE GARAGE</div>
      <button className="ghost" type="button" disabled={loading||busy} onClick={()=>void refresh()}><RefreshCw size={15}/> Refresh</button></div>
    <p>Save your current calibration and restore it in a later session.</p>
    <form className="garage-form" onSubmit={e=>{e.preventDefault();void saveBuild();}}>
      <label htmlFor="build-name">Build name</label><input id="build-name" value={name} maxLength={80} placeholder="e.g. Street Stage 1" onChange={e=>setName(e.target.value)}/>
      <button className="ghost" disabled={!name.trim()||busy||loading} type="submit"><Save size={16}/> Save current build</button>
    </form>
    {error && <p className="garage-error" role="alert">{error}</p>}
    {notice && <p role="status">{notice}</p>}
    {loading ? <p role="status">Loading garage…</p> : !builds.length && !error ? <p>No saved builds yet.</p> : null}
    <div className="garage-list">{builds.map(b=>{const car=vehicles.find(v=>v.id===b.vehicleId);return <article key={b.id} className="garage-row">
      <div><strong>{b.name}</strong><small>{car?.name ?? b.vehicleId} · {new Date(b.createdAt).toLocaleString()}</small></div>
      <div className="garage-actions"><button type="button" className="ghost" disabled={!car||busy} onClick={()=>{onLoad(b.vehicleId,b.tune);setNotice('Build loaded: '+b.name);}}>Load</button>
      {confirm===b.id ? <><button className="ghost" type="button" disabled={busy} onClick={()=>void removeBuild(b.id)}>Confirm delete</button><button className="ghost" type="button" onClick={()=>setConfirm(null)}>Cancel</button></> : <button className="ghost" type="button" aria-label={'Delete '+b.name} disabled={busy} onClick={()=>setConfirm(b.id)}><Trash2 size={16}/></button>}</div>
    </article>;})}</div>
  </section>;
}
