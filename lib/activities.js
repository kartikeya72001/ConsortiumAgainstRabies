import { supabase } from './supabase';

export const conclave = {
  id: 'conclave',
  title: 'National Conclave on Rabies Prevention & Prophylaxis',
  description: '',
  media_type: 'video',
  media_url: 'https://www.youtube.com/live/KV3O6slSsYg?si=uz7b8fe8Qo14lM9E'
};

export async function getActivities() {
  if (!supabase) return [conclave];
  const { data, error } = await supabase.from('activities').select('*').order('created_at', { ascending: false });
  if (error) {
    console.error('Could not load activities:', error.message);
    return [conclave];
  }
  return data;
}

export function youtubeEmbed(url) {
  try {
    const parsed = new URL(url);
    let id;
    if (parsed.hostname === 'youtu.be') id = parsed.pathname.slice(1);
    else if (['youtube.com', 'www.youtube.com', 'm.youtube.com'].includes(parsed.hostname)) {
      id = parsed.searchParams.get('v') || parsed.pathname.match(/^\/(?:live|embed|shorts)\/([^/]+)/)?.[1];
    }
    return /^[\w-]{11}$/.test(id || '') ? `https://www.youtube.com/embed/${id}` : null;
  } catch { return null; }
}
