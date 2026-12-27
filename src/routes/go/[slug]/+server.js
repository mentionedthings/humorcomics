import { error, redirect } from '@sveltejs/kit';

const BOT = /(facebookexternalhit|facebot|pinterest|twitterbot|whatsapp|linkedinbot|slackbot|discordbot|telegrambot|googlebot|bingbot)/i;

export async function GET({ params, platform, request, url }) {
  const db = platform?.env?.DB;
  const link = db ? await db.prepare('SELECT id,target_url,campaign FROM links WHERE slug=? AND is_active=1').bind(params.slug).first() : null;
  let target = link?.target_url || url.searchParams.get('url');
  if (!target) throw error(db ? 404 : 503, db ? 'Link not found.' : 'Link database is not configured.');
  let parsedTarget;
  try { parsedTarget = new URL(target); } catch { throw error(400, 'Invalid destination URL.'); }
  if (!['http:', 'https:'].includes(parsedTarget.protocol) || parsedTarget.username || parsedTarget.password) throw error(400, 'Invalid destination URL.');
  const ua = request.headers.get('user-agent') || '';
  if (!BOT.test(ua) && db && link) {
    const referrer = request.headers.get('referer') || '';
    let host = '';
    try { host = referrer ? new URL(referrer).hostname : ''; } catch {}
    const sourceParam = url.searchParams.get('utm_source') || '';
    const channel = url.searchParams.get('channel') || '';
    const source = /pinterest/i.test(`${channel} ${sourceParam} ${host}`) ? 'pinterest'
      : /facebook/i.test(`${channel} ${sourceParam} ${host}`) || /fb\./i.test(host) ? 'facebook'
      : sourceParam ? sourceParam.slice(0, 40).toLowerCase() : 'direct';
    const uaLower = ua.toLowerCase();
    const device = /tablet|ipad/i.test(uaLower) ? 'tablet' : /mobile|android|iphone/i.test(uaLower) ? 'mobile' : 'desktop';
    const country = request.headers.get('cf-ipcountry') || 'unknown';
    await db.batch([
      db.prepare('INSERT INTO click_events (id,link_id,source,device,country,referrer_host) VALUES (?,?,?,?,?,?)')
        .bind(crypto.randomUUID(), link.id, source, device, country, host.slice(0, 180)),
      db.prepare('UPDATE links SET updated_at=CURRENT_TIMESTAMP WHERE id=?').bind(link.id)
    ]);
  }
  const destination = parsedTarget;
  const channel = url.searchParams.get('channel');
  if (channel === 'facebook' || channel === 'pinterest') {
    if (!destination.searchParams.has('utm_source')) destination.searchParams.set('utm_source', channel);
    if (!destination.searchParams.has('utm_medium')) destination.searchParams.set('utm_medium', 'social');
    if (link?.campaign && !destination.searchParams.has('utm_campaign')) destination.searchParams.set('utm_campaign', link.campaign);
  }
  throw redirect(302, destination.toString());
}
