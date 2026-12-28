import { error } from '@sveltejs/kit';

const CRAWLERS = /(facebookexternalhit|facebot|pinterest|twitterbot|whatsapp|linkedinbot|slackbot|discordbot|telegrambot|googlebot|bingbot)/i;

export async function load({ params, platform, url, request }) {
  const channel = params.platform;
  if (!['facebook', 'pinterest'].includes(channel)) throw error(404, 'Sharing channel not found.');
  const db = platform?.env?.DB;
  if (!db) throw error(503, 'Sharing database is not configured.');
  const link = await db.prepare('SELECT * FROM links WHERE slug=? AND is_active=1').bind(params.slug).first();
  if (!link) throw error(404, 'Sharing link not found.');
  const enabledPlatforms = String(link.platforms || 'facebook,pinterest').split(',');
  if (!enabledPlatforms.includes(channel)) throw error(404, `This link was not created for ${channel}.`);
  const isPinterest = channel === 'pinterest';
  const imageKey = isPinterest ? (link.pinterest_image_key || link.facebook_image_key) : link.facebook_image_key;
  const image = imageKey && /^https:\/\//i.test(imageKey) ? imageKey : '';
  return {
    channel,
    title: isPinterest ? link.pinterest_title : link.facebook_title,
    description: isPinterest ? link.pinterest_description : link.facebook_description,
    image,
    imageAlt: link.image_alt || (isPinterest ? link.pinterest_title : link.facebook_title),
    canonicalUrl: url.href,
    destination: link.target_url,
    slug: link.slug,
    siteName: platform?.env?.BRAND_SITE_NAME || 'ComicsConnoisseurs.com',
    isCrawler: CRAWLERS.test(request.headers.get('user-agent') || '')
  };
}
