<script>
  export let data;
  export let form;
  let password = '';
  let targetUrl = '';
  let facebookTitle = '';
  let facebookDescription = '';
  let pinterestTitle = '';
  let pinterestDescription = '';
  let facebookImageKey = '';
  let pinterestImageKey = '';
  let imageAlt = '';
  let slug = '';
  let campaign = '';
  let enableFacebook = true;
  let enablePinterest = true;
  let copied = false;
  $: authenticated = form?.success ? true : form?.loggedOut ? false : Boolean(data?.isAuthenticated);
  $: generatedUrl = form?.created ? form.generatedUrl : '';
  $: facebookShareUrl = form?.created ? form.facebookUrl : '';
  $: pinterestShareUrl = form?.created ? form.pinterestUrl : '';
  async function copy(value) {
    await navigator.clipboard.writeText(value);
    copied = true;
    setTimeout(() => copied = false, 1800);
  }
</script>

<svelte:head>
  <title>HumSurf · Social Link Manager</title>
  <meta name="description" content="Manage Facebook and Pinterest sharing links and analytics." />
</svelte:head>

<div class="shell">
  <aside class="sidebar">
    <a class="brand" href="/"> <span class="brand-mark">H</span><span>HumSurf<small>Social Link Manager</small></span></a>
    <div class="nav-label">WORKSPACE</div>
    <a class="nav active" href="/">▦ <span>Dashboard</span></a>
    <a class="nav" href="#create">＋ <span>Create sharing link</span></a>
    <a class="nav" href="#links">↗ <span>All links</span></a>
    <div class="sidebar-note"><strong>Channels</strong><span>● Facebook</span><span>● Pinterest</span></div>
    <div class="sidebar-foot">Cloudflare-powered<br/>Link management</div>
  </aside>

  <main class="main">
    {#if !authenticated}
      <section class="login-card">
        <div class="brand-mark large">H</div><p class="eyebrow">ADMIN WORKSPACE</p><h1>Welcome back</h1><p class="muted">Sign in to manage your social sharing links.</p>
        <form method="POST" action="?/login" class="stack">
          <label>Password<input name="password" type="password" bind:value={password} required autocomplete="current-password" placeholder="Enter admin password"/></label>
          {#if form?.incorrect}<p class="error">Incorrect password. Please try again.</p>{/if}
          {#if form?.error}<p class="error">{form.error}</p>{/if}
          <button class="primary">Sign in to dashboard</button>
        </form>
      </section>
    {:else}
      <header class="page-head"><div><p class="eyebrow">OVERVIEW</p><h1>Dashboard</h1><p class="muted">Create, manage and measure your Facebook and Pinterest sharing links.</p></div>
        <form method="POST" action="?/logout"><button class="quiet">Sign out ↗</button></form>
      </header>
      {#if data.setupMissing}<div class="notice"><strong>Cloudflare database setup required:</strong> {data.setupError || "D1 binding is not connected yet. Configure the database and apply migrations/0001_initial.sql."} Your link creation will become available after setup.</div>{/if}
      <section class="stats">
        <article class="stat"><span>Total links</span><strong>{data.stats?.total_links ?? 0}</strong><small>Saved sharing links</small></article>
        <article class="stat"><span>Total clicks</span><strong>{data.stats?.total_clicks ?? 0}</strong><small>Tracked outbound visits</small></article>
        <article class="stat"><span>Last 30 days</span><strong>{data.stats?.clicks_30d ?? 0}</strong><small>Outbound visits</small></article>
        <article class="stat"><span>Active links</span><strong>{data.stats?.active_links ?? 0}</strong><small>Available to share</small></article>
      </section>

      {#if generatedUrl}<div class="success"><div><strong>Sharing link{form.platforms?.length === 1 ? '' : 's'} created successfully</strong>{#if facebookShareUrl}<p><a href={facebookShareUrl} target="_blank" rel="noreferrer">Facebook preview link</a>: {facebookShareUrl}</p>{/if}{#if pinterestShareUrl}<p><a href={pinterestShareUrl} target="_blank" rel="noreferrer">Pinterest preview link</a>: {pinterestShareUrl}</p>{/if}</div><div class="copy-actions">{#if facebookShareUrl}<button class="primary" type="button" on:click={() => copy(facebookShareUrl)}>{copied ? 'Copied!' : 'Copy Facebook'}</button>{/if}{#if pinterestShareUrl}<button class="primary secondary" type="button" on:click={() => copy(pinterestShareUrl)}>Copy Pinterest</button>{/if}</div></div>{/if}
      {#if form?.error}<div class="notice error">{form.error}</div>{/if}

      <section class="panel" id="create">
        <div class="panel-head"><div><p class="eyebrow">NEW CAMPAIGN</p><h2>Create sharing link</h2><p class="muted">Set platform-specific titles, descriptions and images.</p></div><span class="tag">Facebook + Pinterest</span></div>
        <form method="POST" action="?/create" class="create-form">
          <fieldset class="platform-select"><legend>Generate sharing link for</legend>
            <label class="platform-choice"><input type="checkbox" name="platforms" value="facebook" bind:checked={enableFacebook}/> Facebook</label>
            <label class="platform-choice"><input type="checkbox" name="platforms" value="pinterest" bind:checked={enablePinterest}/> Pinterest</label>
            <small>Select one platform or both. Only selected platform fields will be required.</small>
          </fieldset>
          <label class="full">Destination article URL<input name="target_url" type="url" bind:value={targetUrl} required placeholder="https://comicsconnoisseurs.com/your-article/"/></label>
          <label>Short link slug <input name="slug" bind:value={slug} placeholder="funny-comic-strip"/></label>
          <label>Campaign / UTM label <input name="campaign" bind:value={campaign} placeholder="facebook-december"/></label>
          <div class="platform-card"><div class="platform-title"><span class="fb-icon">f</span><strong>Facebook preview</strong></div>
            <label>Facebook title<input name="facebook_title" bind:value={facebookTitle} required={enableFacebook} disabled={!enableFacebook} maxlength="180" placeholder="Your Facebook headline"/></label>
            <label>Description<textarea name="facebook_description" bind:value={facebookDescription} disabled={!enableFacebook} maxlength="300" rows="3" placeholder="Write an engaging preview description"></textarea></label>
            <label>Facebook preview image URL<input name="facebook_image_key" type="url" bind:value={facebookImageKey} disabled={!enableFacebook} placeholder="https://comicsconnoisseurs.com/wp-content/uploads/...jpg"/><small>Paste a public HTTPS image URL from your WordPress Media Library.</small>{#if facebookImageKey}<img class="upload-preview" src={facebookImageKey} alt="Facebook preview"/>{/if}</label>
          </div>
          <div class="platform-card"><div class="platform-title"><span class="pin-icon">P</span><strong>Pinterest preview</strong></div>
            <label>Pinterest title<input name="pinterest_title" bind:value={pinterestTitle} required={enablePinterest && !enableFacebook} disabled={!enablePinterest} maxlength="180" placeholder="Pinterest pin title (defaults to Facebook title)"/></label>
            <label>Description<textarea name="pinterest_description" bind:value={pinterestDescription} disabled={!enablePinterest} maxlength="500" rows="3" placeholder="Pinterest-focused description"></textarea></label>
            <label>Pinterest preview image URL<input name="pinterest_image_key" type="url" bind:value={pinterestImageKey} disabled={!enablePinterest} placeholder="https://comicsconnoisseurs.com/wp-content/uploads/...jpg"/><small>Use a public HTTPS image URL; vertical 2:3 images are recommended.</small>{#if pinterestImageKey}<img class="upload-preview pin-preview" src={pinterestImageKey} alt="Pinterest preview"/>{/if}</label>
          </div>
          <label class="full">Image alt text<input name="image_alt" bind:value={imageAlt} maxlength="250" placeholder="Describe the selected comic image"/></label>
          <div class="full form-actions"><p class="muted">Use public HTTPS image URLs. Facebook and Pinterest can have separate images and metadata; if Pinterest image is blank, Facebook image is reused.</p><button class="primary" disabled={!enableFacebook && !enablePinterest}>Create selected sharing link →</button></div>
        </form>
      </section>

      <section class="stats-panels">
        <div class="panel"><div class="panel-head"><div><p class="eyebrow">TRAFFIC SOURCES</p><h2>Platform performance</h2></div><span class="tag">30 days</span></div>
          {#if data.sources?.length}{#each data.sources as source}<div class="source-row"><span>{source.source}</span><strong>{source.clicks}</strong></div>{/each}{:else}<p class="muted">No tracked visits yet.</p>{/if}
        </div>
        <div class="panel"><div class="panel-head"><div><p class="eyebrow">TREND</p><h2>Daily outbound clicks</h2></div><span class="tag">14 days</span></div>
          {#if data.daily?.length}<div class="bars">{#each data.daily as day}<div class="bar-col" title={`${day.day}: ${day.clicks} clicks`}><div class="bar" style={`height:${Math.max(5, day.clicks / Math.max(...data.daily.map((d) => d.clicks)) * 100)}%`}></div><small>{day.day.slice(5)}</small></div>{/each}</div>{:else}<p class="muted">Daily trend will appear after visits are recorded.</p>{/if}
        </div>
      </section>
      <section class="stats-panels detail-analytics">
        <div class="panel"><div class="panel-head"><div><p class="eyebrow">DEVICES</p><h2>Visitor devices</h2></div><span class="tag">30 days</span></div>
          {#if data.devices?.length}{#each data.devices as item}<div class="source-row"><span>{item.device}</span><strong>{item.clicks}</strong></div>{/each}{:else}<p class="muted">No device data yet.</p>{/if}
        </div>
        <div class="panel"><div class="panel-head"><div><p class="eyebrow">GEOGRAPHY</p><h2>Top countries</h2></div><span class="tag">30 days</span></div>
          {#if data.countries?.length}{#each data.countries as item}<div class="source-row"><span>{item.country}</span><strong>{item.clicks}</strong></div>{/each}{:else}<p class="muted">Country data will appear after visits.</p>{/if}
        </div>
      </section>
      <section class="panel" id="links"><div class="panel-head"><div><p class="eyebrow">LIBRARY</p><h2>Recent sharing links</h2></div><div class="copy-actions"><a class="export-link" href="/api/export">Export CSV ↓</a><span class="tag">Latest 100</span></div></div>
        {#if data.links?.length}
          <div class="table-wrap"><table><thead><tr><th>SHARING LINKS</th><th>DESTINATION</th><th>CAMPAIGN</th><th>CLICKS</th><th>STATUS</th><th>ACTION</th></tr></thead><tbody>
            {#each data.links as link}<tr><td>{#if !link.platforms || link.platforms.split(",").includes("facebook")}<a href={`/share/facebook/${link.slug}`} target="_blank" rel="noreferrer">Facebook</a>{/if}{#if (!link.platforms || link.platforms.split(",").includes("facebook")) && (!link.platforms || link.platforms.split(",").includes("pinterest"))} · {/if}{#if !link.platforms || link.platforms.split(",").includes("pinterest")}<a href={`/share/pinterest/${link.slug}`} target="_blank" rel="noreferrer">Pinterest</a>{/if}<small>{link.facebook_title}</small></td><td class="destination">{link.target_url}</td><td>{link.campaign || '—'}</td><td><strong>{link.clicks}</strong></td><td><span class:off={!link.is_active} class="status">{link.is_active ? 'Active' : 'Disabled'}</span></td><td><form method="POST" action="?/toggle"><input type="hidden" name="id" value={link.id}/><button class="table-action">{link.is_active ? 'Disable' : 'Enable'}</button></form></td></tr>{/each}
          </tbody></table></div>
        {:else}<div class="empty"><strong>No links yet</strong><p>Your generated sharing links will appear here.</p></div>{/if}
      </section>
    {/if}
    <footer>HumSurf Social Link Manager <span>·</span> Built for Facebook & Pinterest workflows</footer>
  </main>
</div>

<style>
  :global(*){box-sizing:border-box}:global(body){margin:0;background:#f5f7fb;color:#172033;font-family:Inter,ui-sans-serif,system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}:global(button),:global(input),:global(textarea){font:inherit}.shell{min-height:100vh}.sidebar{width:248px;position:fixed;inset:0 auto 0 0;background:#111827;color:#e5e7eb;padding:27px 18px;display:flex;flex-direction:column;z-index:2}.brand{display:flex;align-items:center;gap:11px;color:#fff;text-decoration:none;font-weight:750;font-size:18px}.brand small{display:block;color:#9ca3af;font-size:11px;font-weight:500;margin-top:3px}.brand-mark{width:37px;height:37px;border-radius:11px;background:#6d5dfc;color:white;display:grid;place-items:center;font-weight:800;font-size:20px}.brand-mark.large{width:48px;height:48px;font-size:25px;margin-bottom:20px}.nav-label,.eyebrow{font-size:10px;letter-spacing:1.5px;font-weight:800;color:#8b93a7}.nav-label{margin:48px 10px 12px}.nav{padding:12px 11px;border-radius:9px;color:#aeb6c7;text-decoration:none;display:flex;gap:12px;font-size:13px;margin:2px 0}.nav.active{background:#282e43;color:#fff}.sidebar-note{margin-top:36px;border-top:1px solid #293143;padding:20px 10px;display:grid;gap:13px;font-size:12px;color:#aeb6c7}.sidebar-note strong{color:#fff}.sidebar-foot{margin-top:auto;color:#737e91;font-size:11px;line-height:1.7;padding:10px}.main{margin-left:248px;padding:38px clamp(22px,4vw,58px);max-width:1600px}.page-head{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:26px}.page-head h1,.login-card h1{font-size:29px;letter-spacing:-.8px;margin:7px 0}.muted{color:#7b8496;font-size:13px;line-height:1.55;margin:6px 0}.quiet{background:#fff;border:1px solid #e2e6ee;padding:9px 14px;border-radius:8px;color:#4b5563;cursor:pointer}.stats-panels{display:grid;grid-template-columns:1fr 1.5fr;gap:15px;margin-bottom:22px}.source-row{display:flex;justify-content:space-between;padding:10px 0;border-bottom:1px solid #f0f2f6;text-transform:capitalize;font-size:12px}.bars{height:145px;display:flex;align-items:flex-end;gap:7px;padding-top:12px}.bar-col{height:100%;flex:1;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:7px;min-width:0}.bar{width:100%;min-height:4px;border-radius:4px 4px 0 0;background:#776cf0}.bar-col small{font-size:9px;color:#9299a7;white-space:nowrap}.stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:15px;margin-bottom:22px}.stat,.panel{background:#fff;border:1px solid #e8ebf2;border-radius:13px;box-shadow:0 3px 14px #18243a08}.stat{padding:19px}.stat span,.stat small{display:block;color:#7b8496;font-size:12px}.stat strong{display:block;font-size:27px;letter-spacing:-.7px;margin:10px 0 3px}.panel{padding:24px;margin-bottom:22px}.panel-head{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:22px}.panel h2{font-size:19px;margin:5px 0}.tag{font-size:11px;color:#6256df;background:#f0efff;border-radius:20px;padding:7px 11px;font-weight:700}.platform-select{grid-column:1/-1;border:1px solid #dfe3ec;border-radius:12px;padding:14px 16px;display:flex;align-items:center;gap:20px;flex-wrap:wrap;margin:0 0 4px}.platform-select legend{font-weight:750;padding:0 6px;color:#30394b}.create-form .platform-choice{display:flex;flex-direction:row;align-items:center;gap:8px;margin:0;color:#374151;font-weight:700}.platform-choice input{width:17px;height:17px;accent-color:#635bdb}.platform-select small{color:#7b8496;flex-basis:100%}
.create-form{display:grid;grid-template-columns:1fr 1fr;gap:17px}.create-form label,.stack label{font-size:12px;font-weight:700;color:#4b5563;display:flex;flex-direction:column;gap:7px}.create-form input,.create-form textarea,.stack input{width:100%;border:1px solid #dfe3ec;border-radius:8px;padding:11px 12px;outline:none;background:#fff;color:#1f2937;font-size:13px}.create-form input:focus,.create-form textarea:focus,.stack input:focus{border-color:#8075f7;box-shadow:0 0 0 3px #8075f71c}.full{grid-column:1/-1}.platform-card{border:1px solid #e7eaf1;border-radius:10px;padding:16px;display:grid;gap:13px;background:#fcfcfe}.upload-preview{display:block;max-width:180px;max-height:130px;object-fit:contain;border-radius:7px;border:1px solid #e7eaf1;margin-top:5px}.upload-preview.pin-preview{max-height:180px}.platform-title{display:flex;align-items:center;gap:9px;font-size:13px;margin-bottom:2px}.fb-icon,.pin-icon{width:24px;height:24px;border-radius:7px;display:grid;place-items:center;font-weight:800;color:white;background:#1877f2}.pin-icon{background:#bd081c}.form-actions{display:flex;align-items:center;justify-content:space-between;gap:15px}.form-actions p{max-width:560px}.primary{border:0;border-radius:8px;background:#6256e8;color:#fff;font-weight:700;padding:11px 17px;cursor:pointer;white-space:nowrap}.primary:hover{background:#5145d0}.primary:disabled{opacity:.5;cursor:not-allowed}.table-wrap{overflow:auto}table{width:100%;border-collapse:collapse;text-align:left;font-size:12px}th{color:#8991a1;font-size:10px;letter-spacing:.8px;font-weight:800;padding:12px;border-bottom:1px solid #edf0f5}td{padding:14px 12px;border-bottom:1px solid #f0f2f6;max-width:260px}td a{color:#5549d7;text-decoration:none;font-weight:700}td small{display:block;color:#8991a1;margin-top:4px}.export-link{color:#6256e8;text-decoration:none;font-size:12px;font-weight:700;padding:7px 10px;border:1px solid #e2e6ee;border-radius:7px}.table-action{border:1px solid #e2e6ee;background:#fff;border-radius:6px;padding:6px 9px;color:#5d6575;font-size:11px;cursor:pointer}.destination{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#70798b}.status{background:#e9f8ef;color:#16834a;padding:5px 8px;border-radius:20px;font-size:10px;font-weight:700}.status.off{background:#f1f2f5;color:#737b8b}.empty{text-align:center;padding:38px;color:#737b8b;font-size:13px}.empty strong{color:#333d50}.notice,.success{padding:15px 17px;border-radius:10px;margin-bottom:18px;font-size:13px}.notice{background:#fff8e8;border:1px solid #f4dfae;color:#795c1d}.notice code{background:#f5eddb;padding:2px 4px;border-radius:4px}.success{background:#edfaf2;border:1px solid #ccebd7;display:flex;justify-content:space-between;align-items:center;gap:15px}.success p{margin:5px 0 0;word-break:break-all;color:#287348}.success a{color:#287348;font-weight:700}.copy-actions{display:flex;gap:8px}.primary.secondary{background:#bd081c}.primary.secondary:hover{background:#9f0718}.login-card{max-width:420px;margin:9vh auto;background:white;border:1px solid #e8ebf2;border-radius:16px;padding:34px;box-shadow:0 8px 35px #18243a0c}.stack{display:grid;gap:17px;margin-top:25px}.error{color:#c52d40;font-size:12px}.login-card .muted{margin-bottom:0}footer{text-align:center;color:#9aa1af;font-size:11px;padding:12px 0 30px}footer span{padding:0 6px}@media(max-width:1050px){.stats-panels{grid-template-columns:1fr}.stats{grid-template-columns:repeat(2,1fr)}.create-form{grid-template-columns:1fr}.platform-card{grid-column:1/-1}}@media(max-width:700px){.sidebar{position:static;width:auto;height:auto;padding:14px 18px}.sidebar .nav-label,.sidebar .nav,.sidebar-note,.sidebar-foot{display:none}.main{margin:0;padding:24px 16px}.page-head{gap:12px}.page-head h1{font-size:25px}.stats{gap:9px}.stat{padding:14px}.stat strong{font-size:23px}.panel{padding:17px}.form-actions{align-items:stretch;flex-direction:column}.success{align-items:stretch;flex-direction:column}}
</style>
