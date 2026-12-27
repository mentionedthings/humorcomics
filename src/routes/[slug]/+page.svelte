<script>
  export let data;
  $: link = data.link;
</script>
<svelte:head>
  <title>{link.facebook_title}</title>
  <meta name="description" content={link.facebook_description || link.pinterest_description} />
  <link rel="canonical" href={data.canonicalUrl} />
  <meta property="og:type" content="article" />
  <meta property="og:url" content={data.canonicalUrl} />
  <meta property="og:title" content={link.facebook_title} />
  <meta property="og:description" content={link.facebook_description} />
  {#if data.facebookImage}<meta property="og:image" content={data.facebookImage} /><meta property="og:image:alt" content={link.image_alt || link.facebook_title} />{/if}
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content={link.facebook_title} />
  <meta name="twitter:description" content={link.facebook_description} />
  {#if data.facebookImage}<meta name="twitter:image" content={data.facebookImage} />{/if}
  <meta property="og:site_name" content="HumSurf Social Link Manager" />
  <meta name="pinterest-rich-pin" content="true" />
</svelte:head>
<main class="wrap">
  <article class="preview">
    <p class="eyebrow">SHARED ARTICLE</p>
    {#if data.facebookImage}<img class="hero" src={data.facebookImage} alt={link.image_alt || link.facebook_title}/>{/if}
    <h1>{link.facebook_title}</h1>
    {#if link.facebook_description}<p>{link.facebook_description}</p>{/if}
    <a class="continue" href={link.legacy ? `/go/${link.slug}?url=${encodeURIComponent(link.target_url)}` : `/go/${link.slug}`}>Continue to article <span>→</span></a>
    <small>You'll be taken to the original publisher's page.</small>
  </article>
</main>
<style>
  :global(body){margin:0;background:#f4f6fa;font-family:system-ui,-apple-system,"Segoe UI",sans-serif;color:#182033}.wrap{min-height:100vh;display:grid;place-items:center;padding:24px}.preview{width:min(100%,680px);background:#fff;border:1px solid #e6eaf1;border-radius:16px;padding:clamp(20px,5vw,38px);box-shadow:0 10px 35px #1b2a4410}.eyebrow{font-size:10px;letter-spacing:1.5px;font-weight:800;color:#777f91}.hero{display:block;width:100%;max-height:440px;object-fit:contain;background:#f4f5f8;border-radius:10px;margin:18px 0}.preview h1{font-size:clamp(24px,4vw,34px);line-height:1.2;letter-spacing:-.7px}.preview p:not(.eyebrow){color:#697386;line-height:1.65}.continue{display:flex;justify-content:space-between;align-items:center;text-decoration:none;background:#6256e8;color:white;padding:14px 17px;border-radius:9px;font-weight:700;margin-top:25px}.preview small{display:block;color:#9299a7;text-align:center;margin-top:13px;font-size:11px}
</style>
