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

(() => {
  const form = document.getElementById("credit-lead-form");
  if (!form) return;

  const mobile = form.elements.mobile;
  const name = form.elements.name;
  const status = form.querySelector(".lead-status");
  form.addEventListener("input", (event) => {
    event.target.setCustomValidity?.("");
    status.textContent = "";
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const number = mobile.value
      .replace(/[۰-۹]/g, (digit) => "۰۱۲۳۴۵۶۷۸۹".indexOf(digit))
      .replace(/[٠-٩]/g, (digit) => "٠١٢٣٤٥٦٧٨٩".indexOf(digit))
      .replace(/[\s\-()]/g, "")
      .replace(/^(?:\+98|0098)/, "0");
    if (!name.value.trim()) {
      name.setCustomValidity("نام و نام خانوادگی را وارد کنید.");
      name.reportValidity();
      return;
    }
    if (!/^09[0-9]{9}$/.test(number)) {
      mobile.setCustomValidity("شماره موبایل را با قالب ۰۹ و ۱۱ رقم وارد کنید.");
      mobile.reportValidity();
      return;
    }
    form.reset();
    status.textContent = "پیش‌نمایش فرم تکمیل شد. اطلاعاتی ارسال نشد.";
  });

  form.querySelector(".lead-fields").disabled = false;
})();
