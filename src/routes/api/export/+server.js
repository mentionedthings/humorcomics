import { error } from '@sveltejs/kit';
import { env as privateEnv } from '$env/dynamic/private';
import { isAuthenticated } from '$lib/server/auth.js';

function csv(value) {
  return `"${String(value ?? '').replace(/"/g, '""')}"`;
}

export async function GET({ cookies, platform }) {
  const runtime = platform?.env || {};
  const password = runtime.LINK_GEN_PASSWORD || privateEnv.LINK_GEN_PASSWORD;
  if (!(await isAuthenticated(cookies, password))) throw error(401, 'Authentication required.');
  if (!runtime.DB) throw error(503, 'D1 database is not configured.');
  const rows = await runtime.DB.prepare(`SELECT l.slug,l.target_url,l.facebook_title,l.pinterest_title,l.campaign,l.is_active,l.created_at,
    COUNT(c.id) AS clicks, SUM(CASE WHEN c.source='facebook' THEN 1 ELSE 0 END) AS facebook_clicks,
    SUM(CASE WHEN c.source='pinterest' THEN 1 ELSE 0 END) AS pinterest_clicks
    FROM links l LEFT JOIN click_events c ON c.link_id=l.id GROUP BY l.id ORDER BY l.created_at DESC`).all();
  const header = ['slug','target_url','facebook_title','pinterest_title','campaign','is_active','created_at','clicks','facebook_clicks','pinterest_clicks'];
  const lines = [header.map(csv).join(','), ...(rows.results || []).map((row) => header.map((key) => csv(row[key])).join(','))];
  return new Response(lines.join('\r\n'), { headers: {
    'content-type': 'text/csv; charset=utf-8',
    'content-disposition': 'attachment; filename="humsurf-link-analytics.csv"',
    'cache-control': 'no-store'
  }});
}
