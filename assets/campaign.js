(() => {
  const variant = document.documentElement.dataset.variant;
  const query = new URLSearchParams(location.search);
  const attribution = {};
  for (const key of ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"]) {
    const value = query.get(key);
    if (value && /^[a-z0-9._-]{1,80}$/i.test(value)) attribution[key] = value;
  }

  for (const link of document.querySelectorAll("[data-portal]")) {
    const destination = new URL(link.href);
    for (const [key, value] of Object.entries(attribution)) {
      destination.searchParams.set(key, value);
    }
    destination.searchParams.set("landing_variant", variant);
    link.href = destination.href;
  }

  const track = (event, placement) => {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({
      event,
      landing_variant: variant,
      ...(placement ? { cta_placement: placement } : {}),
      ...attribution
    });
  };
  track("credit_landing_view");
  document.addEventListener("click", (event) => {
    const link = event.target.closest("a[data-portal], a[data-event]");
    if (!link) return;
    if (link.dataset.portal) track("credit_portal_click", link.dataset.portal);
    else track(link.dataset.event);
  });
})();
