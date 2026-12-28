import { fail } from '@sveltejs/kit';
import { env as privateEnv } from '$env/dynamic/private';
import { clearAuthCookie, isAuthenticated, setAuthCookie } from '$lib/server/auth.js';

function bindings(platform) {
  return platform?.env || {};
}

function validHttpUrl(value) {
  try {
    const parsed = new URL(value);
    return ['http:', 'https:'].includes(parsed.protocol) && !parsed.username && !parsed.password;
  } catch { return false; }
}

function safeImageUrl(value) {
  const imageUrl = String(value || '').trim();
  if (!imageUrl) return '';
  try {
    const parsed = new URL(imageUrl);
    if (parsed.protocol !== 'https:' || parsed.username || parsed.password) return null;
    if (imageUrl.length > 2048) return null;
    return parsed.toString();
  } catch { return null; }
}

function makeSlug(value) {
  const slug = value.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 70);
  return slug || 'share';
}

export const load = async ({ cookies, platform, url }) => {
  const runtime = bindings(platform);
  const password = runtime.LINK_GEN_PASSWORD || privateEnv.LINK_GEN_PASSWORD;
  const authenticated = await isAuthenticated(cookies, password);
  if (!authenticated) return { isAuthenticated: false, links: [], stats: null, setupMissing: !runtime.DB };

  const db = runtime.DB;
  if (!db) return { isAuthenticated: true, links: [], stats: null, setupMissing: true };

  try {
    const [linksResult, statsResult, sourcesResult, dailyResult, devicesResult, countriesResult] = await Promise.all([
      db.prepare(`SELECT l.*, COALESCE((SELECT COUNT(*) FROM click_events c WHERE c.link_id=l.id),0) AS clicks
        FROM links l ORDER BY l.created_at DESC LIMIT 100`).all(),
      db.prepare(`SELECT COUNT(*) AS total_links,
        (SELECT COUNT(*) FROM click_events) AS total_clicks,
        (SELECT COUNT(*) FROM click_events WHERE clicked_at >= datetime('now','-30 days')) AS clicks_30d,
        (SELECT COUNT(*) FROM links WHERE is_active=1) AS active_links
        FROM links`).first(),
      db.prepare(`SELECT source, COUNT(*) AS clicks FROM click_events WHERE clicked_at >= datetime('now','-30 days') GROUP BY source ORDER BY clicks DESC`).all(),
      db.prepare(`SELECT date(clicked_at) AS day, COUNT(*) AS clicks FROM click_events WHERE clicked_at >= datetime('now','-13 days') GROUP BY date(clicked_at) ORDER BY day ASC`).all(),
      db.prepare(`SELECT device, COUNT(*) AS clicks FROM click_events WHERE clicked_at >= datetime('now','-30 days') GROUP BY device ORDER BY clicks DESC`).all(),
      db.prepare(`SELECT country, COUNT(*) AS clicks FROM click_events WHERE clicked_at >= datetime('now','-30 days') GROUP BY country ORDER BY clicks DESC LIMIT 8`).all()
    ]);
    return { isAuthenticated: true, links: linksResult.results || [], stats: statsResult, sources: sourcesResult.results || [], daily: dailyResult.results || [], devices: devicesResult.results || [], countries: countriesResult.results || [], setupMissing: false, origin: url.origin };
  } catch (err) {
    console.error('HumSurf dashboard D1 query failed:', err?.message || err);
    return {
      isAuthenticated: true, links: [], stats: null, sources: [], daily: [],
      devices: [], countries: [], setupMissing: true,
      setupError: 'The D1 database is connected, but its tables are missing or the schema is outdated. Apply migrations/0001_initial.sql to the same D1 database bound as DB, then reload this page.',
      origin: url.origin
    };
  }
};

export const actions = {
  login: async ({ request, cookies, platform, url }) => {
    const runtime = bindings(platform);
    const correctPassword = runtime.LINK_GEN_PASSWORD || privateEnv.LINK_GEN_PASSWORD;
    const data = await request.formData();
    const password = data.get('password');
    if (!correctPassword) return fail(500, { error: 'Set LINK_GEN_PASSWORD in Cloudflare Worker secrets.' });
    if (typeof password === 'string' && password === correctPassword) {
      await setAuthCookie(cookies, correctPassword, url.protocol === 'https:');
      return { success: true };
    }
    return fail(401, { incorrect: true });
  },
  logout: async ({ cookies }) => {
    clearAuthCookie(cookies);
    return { loggedOut: true };
  },
  create: async ({ request, cookies, platform, url }) => {
    const runtime = bindings(platform);
    const password = runtime.LINK_GEN_PASSWORD || privateEnv.LINK_GEN_PASSWORD;
    if (!(await isAuthenticated(cookies, password))) return fail(401, { error: 'Please log in again.' });
    const db = runtime.DB;
    if (!db) return fail(503, { error: 'D1 database binding is missing.' });
    const form = await request.formData();
    const targetUrl = String(form.get('target_url') || '').trim();
    if (!validHttpUrl(targetUrl)) return fail(400, { error: 'Enter a valid public HTTP or HTTPS destination URL.' });

    const selectedPlatforms = [...new Set(form.getAll('platforms').map((value) => String(value)))].filter((value) => value === 'facebook' || value === 'pinterest');
    if (selectedPlatforms.length === 0) return fail(400, { error: 'Select Facebook, Pinterest, or both before creating the sharing link.' });
    const useFacebook = selectedPlatforms.includes('facebook');
    const usePinterest = selectedPlatforms.includes('pinterest');
    const enteredFbTitle = String(form.get('facebook_title') || '').trim().slice(0, 180);
    const enteredPinTitle = String(form.get('pinterest_title') || '').trim().slice(0, 180);
    if (useFacebook && !enteredFbTitle) return fail(400, { error: 'Enter a Facebook title or deselect Facebook.' });
    if (usePinterest && !useFacebook && !enteredPinTitle) return fail(400, { error: 'Enter a Pinterest title or select Facebook to reuse its title.' });
    const fbTitle = useFacebook ? enteredFbTitle : '';
    const fbDescription = useFacebook ? String(form.get('facebook_description') || '').trim().slice(0, 300) : '';
    const pinTitle = usePinterest ? (enteredPinTitle || enteredFbTitle || 'Read the story') : '';
    const pinDescription = usePinterest ? String(form.get('pinterest_description') || (useFacebook ? form.get('facebook_description') : '') || '').trim().slice(0, 500) : '';
    const fbImage = useFacebook ? safeImageUrl(form.get('facebook_image_key')) : '';
    const pinImage = usePinterest ? safeImageUrl(form.get('pinterest_image_key') || (useFacebook ? form.get('facebook_image_key') : '')) : '';
    if (fbImage === null || pinImage === null) return fail(400, { error: 'Images must use a valid public HTTPS image URL. Upload images to your WordPress Media Library and paste the direct image URL.' });
    const imageAlt = String(form.get('image_alt') || '').trim().slice(0, 250);
    const campaign = String(form.get('campaign') || '').trim().slice(0, 100);
    const platformsValue = selectedPlatforms.join(',');
    const baseSlug = makeSlug(String(form.get('slug') || fbTitle));
    let slug = baseSlug;
    for (let attempt = 0; attempt < 5; attempt++) {
      const exists = await db.prepare('SELECT id FROM links WHERE slug=?').bind(slug).first();
      if (!exists) break;
      slug = `${baseSlug}-${crypto.randomUUID().slice(0, 5)}`;
    }
    const id = crypto.randomUUID();
    await db.prepare(`INSERT INTO links
      (id,slug,target_url,facebook_title,facebook_description,facebook_image_key,pinterest_title,pinterest_description,pinterest_image_key,image_alt,campaign,platforms)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`)
      .bind(id, slug, targetUrl, fbTitle || 'Read the story', fbDescription, fbImage, pinTitle || 'Read the story', pinDescription, pinImage, imageAlt, campaign, platformsValue).run();
    const facebookUrl = useFacebook ? `${url.origin}/share/facebook/${slug}` : '';
    const pinterestUrl = usePinterest ? `${url.origin}/share/pinterest/${slug}` : '';
    return { created: true, platforms: selectedPlatforms, facebookUrl, pinterestUrl, generatedUrl: facebookUrl || pinterestUrl };
  },
  toggle: async ({ request, cookies, platform }) => {
    const runtime = bindings(platform);
    const password = runtime.LINK_GEN_PASSWORD || privateEnv.LINK_GEN_PASSWORD;
    if (!(await isAuthenticated(cookies, password))) return fail(401, { error: 'Please log in again.' });
    const form = await request.formData();
    const id = String(form.get('id') || '');
    const db = runtime.DB;
    if (!db || !id) return fail(400, { error: 'Invalid link request.' });
    await db.prepare('UPDATE links SET is_active=CASE WHEN is_active=1 THEN 0 ELSE 1 END, updated_at=CURRENT_TIMESTAMP WHERE id=?').bind(id).run();
    return { toggled: true };
  }
};
