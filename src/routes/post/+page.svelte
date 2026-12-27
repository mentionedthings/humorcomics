<script>
  export let data;
</script>
<svelte:head>
  <title>{data.customTitle}</title>
  <meta name="description" content={data.customDescription} />
  <meta property="og:type" content="article" />
  <meta property="og:url" content={data.pageUrl} />
  <meta property="og:title" content={data.customTitle} />
  <meta property="og:description" content={data.customDescription} />
  {#if data.absoluteImageSrc}<meta property="og:image" content={data.absoluteImageSrc} />{/if}
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content={data.customTitle} />
  <meta name="twitter:description" content={data.customDescription} />
  {#if data.absoluteImageSrc}<meta name="twitter:image" content={data.absoluteImageSrc} />{/if}
  {#if data.fbAppId}<meta property="fb:app_id" content={data.fbAppId} />{/if}
</svelte:head>
<main><article>
  <p class="eyebrow">SHARED ARTICLE</p>
  {#if data.absoluteImageSrc}<img src={data.absoluteImageSrc} alt={data.customTitle}/>{/if}
  <h1>{data.customTitle}</h1>
  {#if data.customDescription}<p>{data.customDescription}</p>{/if}
  {#if data.redirectUrl}<a href={data.redirectUrl}>Continue to article →</a>{:else}<p class="error">{data.hasInvalidUrl ? 'The destination URL is invalid.' : 'No destination URL was provided.'}</p>{/if}
</article></main>
<style>
:global(body){margin:0;background:#f4f6fa;font-family:system-ui,sans-serif;color:#182033}main{min-height:100vh;display:grid;place-items:center;padding:24px}article{width:min(100%,680px);background:white;border:1px solid #e6eaf1;border-radius:14px;padding:clamp(20px,5vw,38px)}.eyebrow{font-size:10px;letter-spacing:1.5px;font-weight:800;color:#777f91}img{width:100%;max-height:440px;object-fit:contain;border-radius:9px}h1{font-size:clamp(24px,4vw,34px)}p{color:#697386;line-height:1.6}a{display:block;background:#6256e8;color:#fff;text-decoration:none;padding:14px 17px;border-radius:8px;text-align:center;font-weight:700;margin-top:24px}.error{color:#bd263a}
</style>
