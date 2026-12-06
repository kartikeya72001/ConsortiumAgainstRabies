import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { supabaseUrl } from '@/lib/supabase';
import { getActivities } from '@/lib/activities';

export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json({ activities: await getActivities() });
}

async function change(request) {
  const secret = process.env.ADMIN_SECRET_KEY || 'car_admin_2026_secure';
  if (request.headers.get('authorization') !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !key) {
    return NextResponse.json({ error: 'Activity editing requires SUPABASE_SERVICE_ROLE_KEY on the server and the activities database migration.' }, { status: 503 });
  }
  const db = createClient(supabaseUrl, key, { auth: { persistSession: false } });
  try {
    const body = await request.json();
    if (request.method === 'DELETE') {
      if (!Number.isSafeInteger(Number(body.id)) || Number(body.id) < 1) throw new Error('Invalid activity ID');
      const { error } = await db.from('activities').delete().eq('id', Number(body.id));
      if (error) throw error;
    } else {
      const { title, description = '', media_type, media_url } = body;
      if (typeof title !== 'string' || !title.trim() || typeof description !== 'string' || !['image', 'video', 'pdf'].includes(media_type) || typeof media_url !== 'string') throw new Error('Provide a title, media type and valid link');
      const url = new URL(media_url);
      if (!['http:', 'https:'].includes(url.protocol)) throw new Error('Link must use HTTP or HTTPS');
      const record = { title: title.trim(), description: description.trim(), media_type, media_url: url.href };
      let query;
      if (request.method === 'PUT') {
        if (!Number.isSafeInteger(Number(body.id)) || Number(body.id) < 1) throw new Error('Invalid activity ID');
        query = db.from('activities').update(record).eq('id', Number(body.id));
      } else query = db.from('activities').insert(record);
      const { error } = await query.select().single();
      if (error) throw error;
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: error.message || 'Could not save activity' }, { status: 400 });
  }
}
export const POST = change;
export const PUT = change;
export const DELETE = change;
