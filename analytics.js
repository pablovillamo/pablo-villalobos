(() => {
  const measurementId = 'G-QGR71GN34Y';
  const preferenceKey = 'pv-analytics-consent-v1';
  const disabledKey = 'ga-disable-' + measurementId;
  let tagLoaded = false;
  let preference;

  try {
    preference = localStorage.getItem(preferenceKey);
  } catch {
    // The choice still applies to this page if storage is unavailable.
  }

  const entryKey = 'pv-blog-entry-v1';
  const articlePath = /^\/blog\/([a-z0-9-]{1,80})\/?$/;
  const article = location.pathname.match(articlePath)?.[1];
  const campaignLinks = article ? Array.from(document.querySelectorAll('a[href]')).filter(link => {
    const target = new URL(link.href);
    return ['www.theecomaudit.com', 'theecommethod.com'].includes(target.hostname)
      && target.searchParams.get('utm_source') === 'pablo_blog';
  }) : [];
  const authorityRoute = location.pathname.match(/^\/videos\/([a-z0-9-]{1,80})\/?$/)?.[1]
    ? 'video:' + location.pathname.match(/^\/videos\/([a-z0-9-]{1,80})\/?$/)[1]
    : /^\/videos\/?$/.test(location.pathname) ? 'video:library'
    : /^\/consultor-shopify-costa-rica\/?$/.test(location.pathname) ? 'service:consultor-shopify-costa-rica' : null;
  let searchEntry = null;

  function updateArticleMeasurement(allowed) {
    if (allowed) {
      const ref = document.referrer ? new URL(document.referrer) : null;
      const internal = ref && ref.origin === location.origin;
      const params = new URLSearchParams(location.search);
      const tagged = ['gclid', 'gbraid', 'wbraid', 'msclkid', 'fbclid', 'utm_source', 'utm_medium'].some(key => params.has(key));
      const engine = ref && /^(?:(?:www\.)?google\.(?:com|co\.cr|com\.(?:mx|ar|co|pe|br|gt|ec)|cl|es)|(?:www\.)?bing\.com|(?:www\.)?duckduckgo\.com)$/.test(ref.hostname);
      let previous;
      try { previous = JSON.parse(sessionStorage.getItem(entryKey)); } catch {}
      if (!tagged && article && engine) searchEntry = { article, time: Date.now() };
      else if (!tagged && internal && previous && typeof previous.article === 'string'
        && /^[a-z0-9-]{1,80}$/.test(previous.article) && Date.now() - previous.time >= 0
        && Date.now() - previous.time < 30 * 60 * 1000) {
        searchEntry = { article: previous.article, time: Date.now() };
      } else searchEntry = null;
    } else searchEntry = null;
    try {
      if (searchEntry) sessionStorage.setItem(entryKey, JSON.stringify(searchEntry));
      else sessionStorage.removeItem(entryKey);
    } catch {}
    for (const link of campaignLinks) {
      const target = new URL(link.href);
      target.searchParams.set('utm_medium', searchEntry ? 'organic' : 'referral');
      if (searchEntry) target.searchParams.set('utm_content', searchEntry.article);
      else target.searchParams.delete('utm_content');
      link.href = target.href;
    }
  }

  document.addEventListener('click', event => {
    if (preference !== 'accepted' || !tagLoaded) return;
    const link = event.target.closest?.('a[href]');
    if (!link) return;
    if (authorityRoute && !article) {
      const target = new URL(link.href);
      if (['www.theecomaudit.com','theecomaudit.com','theecommethod.com'].includes(target.hostname)
          && ['pablo_site','pablo_video'].includes(target.searchParams.get('utm_source'))) {
        window.gtag('event', target.hostname === 'theecommethod.com' ? 'authority_method_click' : 'authority_audit_click',
          { content_route: authorityRoute });
      }
      return;
    }
    if (!campaignLinks.includes(link)) return;
    const destination = new URL(link.href);
    window.gtag('event', destination.hostname === 'www.theecomaudit.com' ? 'blog_audit_click' : 'blog_method_click',
      { article_slug: article, search_entry_article: searchEntry?.article || undefined });
  });

  function startAnalytics() {
    updateArticleMeasurement(true);
    window[disabledKey] = false;
    if (tagLoaded) {
      window.gtag('consent', 'update', { analytics_storage: 'granted' });
      return;
    }

    tagLoaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', {
      analytics_storage: 'denied',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied'
    });
    window.gtag('consent', 'update', { analytics_storage: 'granted' });
    window.gtag('js', new Date());
    window.gtag('config', measurementId, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      page_location: location.origin + location.pathname,
      page_referrer: document.referrer ? new URL(document.referrer).origin : ''
    });

    const tag = document.createElement('script');
    if (article) window.gtag('event', 'blog_article_view', { article_slug: article, search_entry_article: searchEntry?.article || undefined });
    if (authorityRoute) window.gtag('event', 'authority_page_view', { content_route: authorityRoute });
    tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurementId;
    document.head.append(tag);
  }

  function savePreference(value) {
    preference = value;
    try {
      localStorage.setItem(preferenceKey, value);
    } catch {
      // Keep the choice for the current page.
    }

    if (value === 'accepted') {
      startAnalytics();
    } else {
      updateArticleMeasurement(false);
      window[disabledKey] = true;
      if (tagLoaded) {
        window.gtag('consent', 'update', { analytics_storage: 'denied' });
      }
    }

    notice.hidden = true;
    preferences.hidden = false;
    preferences.focus();
  }

  const notice = document.createElement('section');
  notice.className = 'pv-analytics-notice';
  notice.setAttribute('aria-label', 'Preferencias de analítica');
  notice.innerHTML = '<p>Con su permiso, usamos Google Analytics para medir las visitas y mejorar el sitio. Puede cambiar su elección en cualquier momento.</p><div class="pv-analytics-actions"><button type="button">Rechazar</button><button type="button">Aceptar analítica</button></div>';
  const [reject, accept] = notice.querySelectorAll('button');
  reject.addEventListener('click', () => savePreference('rejected'));
  accept.addEventListener('click', () => savePreference('accepted'));

  const preferences = document.createElement('button');
  preferences.type = 'button';
  preferences.className = 'pv-analytics-preferences';
  preferences.textContent = 'Preferencias de analítica';
  preferences.addEventListener('click', () => {
    notice.hidden = false;
    preferences.hidden = true;
    reject.focus();
  });

  const hasPreference = preference === 'accepted' || preference === 'rejected';
  notice.hidden = hasPreference;
  preferences.hidden = !hasPreference;
  document.body.append(notice, preferences);

  if (preference === 'accepted') startAnalytics();
})();
