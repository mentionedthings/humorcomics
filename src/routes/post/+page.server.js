import { error } from '@sveltejs/kit';
import { env } from '$env/dynamic/private';

export function load({ url }) {
  const raw = url.searchParams.get('url');
  let destination = '';
  if (raw) {
    try {
      const parsed = new URL(raw);
      if (['http:', 'https:'].includes(parsed.protocol) && !parsed.username && !parsed.password) destination = parsed.toString();
    } catch { /* Invalid legacy destination is rendered as an error state. */ }
  }
  const imageName = (url.searchParams.get('image') || '').trim().split('/').pop()?.split('\\').pop() || '';
  const safeImage = imageName.replace(/[^a-zA-Z0-9._-]/g, '');
  return {
    redirectUrl: destination,
    hasInvalidUrl: Boolean(raw && !destination),
    customTitle: (url.searchParams.get('title') || 'Continue to article').slice(0, 180),
    customDescription: (url.searchParams.get('description') || '').slice(0, 300),
    absoluteImageSrc: safeImage ? `${url.origin}/images/${safeImage}` : '',
    pageUrl: url.href,
    fbAppId: env.FACEBOOK_APP_ID || ''
  };
}
