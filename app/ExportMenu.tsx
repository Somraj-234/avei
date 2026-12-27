import React, { useEffect, useState } from 'react';
import { Bar } from './Bar';
import { api, plainUrl, type ExportJob } from './notes';

const busy = (j: ExportJob | null) => j !== null && !['done', 'failed', 'stopped'].includes(j.state);
const time = (s: number) => (s < 60 ? `${Math.max(1, Math.round(s))} s` : `${Math.floor(s / 60)} min ${Math.round(s % 60)} s`);
/** makes the video file. It keeps going when this page is closed */
export const ExportMenu: React.FC<{ ready: () => Promise<unknown>; frame: () => number }> = ({ ready, frame }) => {
  const [job, setJob] = useState<ExportJob | null>(null), [quality, setQuality] = useState<'full' | 'draft'>('full'), [problem, setProblem] = useState(''), [picture, setPicture] = useState('');
  const look = () => api.exportState().then(setJob, () => undefined), working = busy(job);
  useEffect(() => { void look(); }, []);
  useEffect(() => { if (!working) return; const t = setInterval(look, 1000); return () => clearInterval(t); }, [working]);
  const go = async () => { setProblem(''); try { await ready(); setJob(await api.startExport(quality)); } catch (e) { setProblem((e as Error).message); } };
  const save = async () => { setProblem(''); setPicture('…'); try { await ready(); setPicture((await api.saveFrame(frame())).file); } catch (e) { setPicture(''); setProblem((e as Error).message); } };
  const pct = Math.round((job?.progress ?? 0) * 100), left = job && job.state === 'drawing' && job.progress > 0.03 ? ((Date.now() - job.startedAt) / 1000) * (1 / job.progress - 1) : 0;
  const show = (file: string) => void api.show(file).catch((e) => setProblem(e.message));
  return <><button type="button" className="primary" popoverTarget="export">{working ? `Exporting ${pct}%` : 'Export'}</button>
    <div id="export" className="menu export" popover="auto">
      <h2>Export the video</h2>
      {working ? <>
        <Bar label="Export" pct={job!.state === 'preparing' ? undefined : pct} />
        <p className="empty" role="status">{{ preparing: 'Getting the video ready…', drawing: `Drawing the video, ${pct}%${left ? `. About ${time(left)} left` : ''}`, sound: 'Finishing the sound…' }[job!.state as 'drawing']}</p>
        <div className="actions"><button type="button" className="second" onClick={() => void api.stopExport().then(look)}>Stop</button></div>
      </> : <>
        <div className="modes"><button type="button" aria-pressed={quality === 'full'} onClick={() => setQuality('full')}>Full quality</button><button type="button" aria-pressed={quality === 'draft'} onClick={() => setQuality('draft')}>Quick look</button></div>
        <p className="empty">{quality === 'full' ? 'MP4, 1920 × 1080, best quality.' : 'MP4, 960 × 540. Smaller and rougher, to check it fast.'} Always a new file; older ones stay.</p>
        {job?.state === 'done' && job.file && <div className="done"><video key={job.file} src={plainUrl(`/out/${job.file}`)} controls preload="metadata" aria-label="The exported video" /><p>{job.file} is ready. It took {time(job.seconds ?? 0)}.</p><button type="button" className="link" onClick={() => show(job.file!)}>Show it in its folder</button></div>}
        {job?.state === 'failed' && <p className="error" role="alert">The export stopped: {job.error}</p>}
        {job?.state === 'stopped' && <p className="empty">You stopped the export. No file was made.</p>}
        <div className="actions"><button type="button" className="primary" onClick={() => void go()}>{quality === 'full' ? 'Make the video' : 'Make a quick look'}</button></div>
        <button type="button" className="link picture" disabled={picture === '…'} aria-busy={picture === '…'} onClick={() => void save()}>Save this frame as a picture</button>
        {picture && picture !== '…' && <p className="empty" role="status">Saved {picture}. <button type="button" className="link" onClick={() => show(picture)}>Show it</button></p>}
      </>}
      {problem && <p className="error" role="alert">{problem}</p>}
    </div></>;
};
