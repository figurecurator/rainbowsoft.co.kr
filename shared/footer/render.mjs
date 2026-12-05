const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

export function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => entities[character]);
}

export function escapeWebUrl(url) {
  if (new URL(url).protocol !== "https:") throw new Error(`Expected an HTTPS URL: ${url}`);
  return escapeHtml(url);
}

export function contactHref(email) {
  if (!/^[^\s@?&#<>"']+@[^\s@?&#<>"']+$/.test(email)) throw new Error(`Invalid contact email: ${email}`);
  return `mailto:${escapeHtml(email)}`;
}

export function renderFooter({ company, services }, { site, container, assets, bilingual = false }) {
  function localize(ko, en) {
    if (!bilingual || ko === en) return escapeHtml(ko);
    return `<span class="ko" lang="ko">${escapeHtml(ko)}</span><span class="en" lang="en">${escapeHtml(en)}</span>`;
  }

  const home = site === "rainbowsoft" ? "/" : escapeWebUrl(company.url);
  const serviceLinks = Object.entries(services).map(([id, { name, url }]) => {
    const local = site === id;
    const href = local ? (bilingual ? "./" : "/") : escapeWebUrl(url);
    const arrow = local ? "" : ' <span aria-hidden="true">↗</span>';
    return `        <a href="${href}">${localize(name.ko, name.en)}${arrow}</a>`;
  }).join("\n");

  return `<footer class="rb-footer">
  <div class="${container}">
    <div class="rb-footer__top">
      <a class="rb-footer__wordmark" href="${home}">
        <img src="${assets}/rainbowsoft-wordmark.png" width="294" height="46" alt="${escapeHtml(company.name)}" loading="lazy">
      </a>
      <nav class="rb-footer__services" aria-label="${escapeHtml(company.name)}">
${serviceLinks}
      </nav>
    </div>
    <div class="rb-footer__meta">
      <span>© ${escapeHtml(company.copyrightYear)} ${escapeHtml(company.name)}</span>
      <span>${localize("사업자등록번호", "Business registration no.")} ${escapeHtml(company.registrationNumber)}</span>
      <a href="${contactHref(company.email)}">${escapeHtml(company.email)}</a>
    </div>
  </div>
</footer>`;
}
