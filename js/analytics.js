// PostHog analytics and session replay for wiehen.com.
// Nothing is loaded from PostHog, and it stores nothing in the browser, until the visitor allows it.
(() => {
  // From PostHog: Settings > Project. The phc_ token is public; never put a phx_ key here.
  // While TOKEN is empty, this file does nothing.
  const TOKEN = 'phc_rJzN5e87m8NmfnS7zjxQaD4uVcsEmjwwGJ2sRLntDHK8';
  const API_HOST = 'https://eu.i.posthog.com'; // US projects: https://us.i.posthog.com

  const LIVE_HOSTS = ['wiehen.com', 'www.wiehen.com']; // so local previews aren't tracked
  const CHOICE_KEY = 'analytics-choice'; // 'allowed' or 'declined'

  if (!TOKEN || !LIVE_HOSTS.includes(location.hostname)) return;

  const readChoice = () => { try { return localStorage.getItem(CHOICE_KEY); } catch { return null; } };
  const saveChoice = (value) => { try { localStorage.setItem(CHOICE_KEY, value); } catch { /* ask again next visit */ } };

  const startPostHog = () => {
    // PostHog's official loader, copied unchanged from their install page
    /* eslint-disable */
    !function(t,e){var o,n,p,r;e.__SV||(window.posthog && window.posthog.__loaded)||(window.posthog=e,e._i=[],e.init=function(i,s,a){function g(t,e){var o=e.split(".");2==o.length&&(t=t[o[0]],e=o[1]),t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}}p||((p=t.createElement("script")).type="text/javascript",p.crossOrigin="anonymous",p.async=!0,p.src=s.api_host.replace(".i.posthog.com","-assets.i.posthog.com")+"/static/array.js",p.onerror=function(){p=null},(r=t.getElementsByTagName("script")[0]).parentNode.insertBefore(p,r));var u=e;for(void 0!==a?u=e[a]=[]:a="posthog",u.people=u.people||[],Object.defineProperty(u,"toString",{configurable:!0,enumerable:!0,writable:!0,value:function(t){var e="posthog";return"posthog"!==a&&(e+="."+a),t||(e+=" (stub)"),e}}),Object.defineProperty(u.people,"toString",{configurable:!0,enumerable:!0,writable:!0,value:function(){return u.toString(1)+".people (stub)"}}),o="init capture register register_once register_for_session unregister unregister_for_session getFeatureFlag getFeatureFlagResult isFeatureEnabled reloadFeatureFlags updateEarlyAccessFeatureEnrollment getEarlyAccessFeatures on onFeatureFlags onSessionId getSurveys getActiveMatchingSurveys renderSurvey canRenderSurvey getNextSurveyStep identify setPersonProperties group resetGroups setPersonPropertiesForFlags resetPersonPropertiesForFlags setGroupPropertiesForFlags resetGroupPropertiesForFlags reset get_distinct_id getGroups get_session_id get_session_replay_url alias set_config startSessionRecording stopSessionRecording sessionRecordingStarted captureException loadToolbar get_property getSessionProperty createPersonProfile opt_in_capturing opt_out_capturing has_opted_in_capturing has_opted_out_capturing clear_opt_in_out_capturing debug".split(" "),n=0;n<o.length;n++)g(u,o[n]);e._i.push([i,s,a])},e.__SV=1)}(document,window.posthog||[]);
    /* eslint-enable */
    window.posthog.init(TOKEN, {
      api_host: API_HOST,
      defaults: '2026-08-30',
      person_profiles: 'identified_only',
      session_recording: { maskAllInputs: true },
    });
  };

  // Remove everything PostHog stored (its cookies and storage keys start with ph_ or __ph)
  const clearPostHogData = () => {
    const isPostHog = (name) => /^(ph_|__ph)/.test(name);
    for (const name of ['localStorage', 'sessionStorage']) {
      try {
        const store = window[name];
        Object.keys(store).filter(isPostHog).forEach((key) => store.removeItem(key));
      } catch { /* storage blocked: nothing to clear */ }
    }
    document.cookie.split('; ').map((c) => c.split('=')[0]).filter(isPostHog).forEach((name) => {
      for (const domain of ['', '; domain=.wiehen.com']) document.cookie = `${name}=; path=/; max-age=0${domain}`;
    });
  };

  const settings = document.querySelector('[data-analytics-settings]');
  let notice = null;

  const choose = (value) => {
    const before = readChoice();
    saveChoice(value);
    notice.remove();
    notice = null;
    settings.focus({ preventScroll: true });
    if (value === 'allowed' && before !== 'allowed') startPostHog();
    if (value === 'declined' && before === 'allowed') location.reload(); // stops recording; data is cleared on load
  };

  const showNotice = () => {
    if (notice) return;
    notice = document.createElement('section');
    notice.className = 'consent';
    notice.tabIndex = -1;
    notice.setAttribute('aria-label', 'Analytics choice');
    notice.innerHTML = `
      <p>Can I record how you use this site? PostHog would store an ID in your browser and replay your clicks, scrolling and mouse movement, so I can improve the site. You can change this in the footer. <a href="privacy.html">Privacy policy</a></p>
      <div class="consent__actions">
        <button type="button" data-choice="declined">No thanks</button>
        <button type="button" data-choice="allowed">Allow</button>
      </div>`;
    notice.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => choose(b.dataset.choice)));
    document.body.append(notice);
  };

  settings.hidden = false;
  settings.addEventListener('click', () => { showNotice(); notice.focus(); });

  const choice = readChoice();
  if (choice === 'allowed') startPostHog();
  else {
    clearPostHogData();
    // Legal pages must be readable without a pop-up; the footer link still opens the notice there
    const quiet = document.body.hasAttribute('data-quiet-consent');
    if (choice !== 'declined' && !quiet) showNotice();
  }
})();
