'use client';

import { useEffect, useState } from 'react';

const empty = { title: '', description: '', media_type: 'video', media_url: '' };

export default function ActivityAdmin() {
  const [activities, setActivities] = useState([]);
  const [form, setForm] = useState(empty);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  async function load() {
    try {
      const res = await fetch('/api/activities', { cache: 'no-store' });
      if (!res.ok) throw new Error();
      setActivities((await res.json()).activities);
    } catch { setMessage('Could not load activities.'); }
  }
  useEffect(() => { load(); }, []);

  async function save(e) {
    e.preventDefault();
    await send(form.id ? 'PUT' : 'POST', form);
  }
  async function send(method, body) {
    setBusy(true);
    setMessage('');
    try {
      const res = await fetch('/api/activities', {
        method, headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('car_admin_token') || ''}` }, body: JSON.stringify(body)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not save activity');
      setForm(empty);
      setMessage('Activity saved.');
      await load();
    } catch (err) { setMessage(err.message || 'Could not save activity.'); }
    finally { setBusy(false); }
  }

  return <div className="card" style={{ padding: '1.5rem', background: '#fff' }}>
    <h2>Manage Activities</h2>
    <p>Share a public image, YouTube or other video, or PDF link. Google Drive files must be shared with anyone who has the link.</p>
    {message && <p role="status" style={{ margin: '1rem 0' }}>{message}</p>}
    <form onSubmit={save} style={{ margin: '1.5rem 0' }}>
      <div className="form-group"><label className="form-label" htmlFor="activity-title">Title</label><input id="activity-title" className="form-control" required value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} /></div>
      <div className="form-group"><label className="form-label" htmlFor="activity-description">Description</label><textarea id="activity-description" className="form-control" rows={3} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} /></div>
      <div className="form-group"><label className="form-label" htmlFor="activity-type">Media type</label><select id="activity-type" className="form-control" value={form.media_type} onChange={e => setForm({ ...form, media_type: e.target.value })}><option value="video">Video</option><option value="image">Image</option><option value="pdf">PDF</option></select></div>
      <div className="form-group"><label className="form-label" htmlFor="activity-url">Media link</label><input id="activity-url" className="form-control" type="url" required placeholder="https://..." value={form.media_url} onChange={e => setForm({ ...form, media_url: e.target.value })} /></div>
      <button className="btn btn-primary" disabled={busy} type="submit">{form.id ? 'Save changes' : 'Add activity'}</button>{form.id && <button className="btn btn-outline" type="button" onClick={() => setForm(empty)}>Cancel edit</button>}
    </form>
    {activities.map(activity => <div key={activity.id} style={{ borderTop: '1px solid #e2e8f0', padding: '1rem 0', display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '1rem' }}>
      <strong style={{ flex: 1 }}>{activity.title}</strong>
      <span>{activity.media_type}</span>
      <button className="btn btn-outline btn-sm" type="button" disabled={busy || typeof activity.id !== 'number'} onClick={() => setForm(activity)}>Edit</button>
      <button className="btn btn-outline btn-sm" type="button" disabled={busy || typeof activity.id !== 'number'} onClick={() => { if (confirm('Delete this activity?')) send('DELETE', { id: activity.id }); }}>Delete</button>
    </div>)}
  </div>;
}
