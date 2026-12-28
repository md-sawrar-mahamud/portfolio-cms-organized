/* ==========================================================================
   Portfolio Dynamic Hydration Engine (Full-Stack CMS Integration)
   Loads all CMS collections & settings in a single /api?op=bootstrap call,
   keeping static HTML as instant zero-CLS fallback.
   ========================================================================== */

export const api = {
  list: (c, p = {}) =>
    fetch('/api?' + new URLSearchParams({ c, ...p, _ts: Date.now() }), { cache: 'no-store' })
      .then(r => r.json())
      .then(d => (Array.isArray(d) ? d : []))
      .catch(() => []),
  bootstrap: () =>
    fetch('/api?op=bootstrap&_ts=' + Date.now(), { cache: 'no-store' })
      .then(r => (r.ok ? r.json() : null))
      .catch(() => null)
};

export const esc = s =>
  String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const thumb = (u, w) =>
  String(u || '').includes('/upload/') ? u.replace('/upload/', `/upload/f_auto,q_auto,w_${w}/`) : String(u || '');

export const media = (kind, ref) => api.list('media', { kind, ...(ref ? { ref } : {}) });

const safeUrl = u => /^https?:\/\//i.test(u || '') ? u : '';
const safeHref = u => {
  const s = String(u || '').trim();
  if (!s || /^\s*javascript:/i.test(s)) return '#';
  return s;
};
const safeImg = u => {
  const s = String(u || '').trim();
  if (!s || /^\s*javascript:/i.test(s)) return '';
  return s;
};
const newest = rows => rows.slice().sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)))[0];

/* ---- Photo Grids ---- */
export function fillGrid(el, rows, group) {
  if (!el || !rows?.length) return false;
  el.innerHTML = rows
    .map(
      r =>
        `<div class="shot glass" data-group="${esc(group)}" data-full="${esc(thumb(r.url, 1800))}" data-title="${esc(r.title)}" data-link="${esc(safeUrl(r.link))}"><img src="${esc(thumb(r.url, 600))}" alt="${esc(r.title || 'Photo')}" loading="lazy"><span class="plus"><i class="fa-solid fa-expand"></i></span></div>`
    )
    .join('');
  return true;
}

/* ---- Built-in PDF Canvas Viewer ---- */
let pdfjs;
const loadPdfJs = () =>
  (pdfjs ??= new Promise((res, rej) => {
    const s = document.createElement('script');
    s.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
    s.onload = () => {
      pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
      res(pdfjsLib);
    };
    s.onerror = rej;
    document.head.appendChild(s);
  }));

export async function openPdf(url, title = 'Document') {
  const o = document.createElement('div');
  o.className = 'pdfv';
  o.setAttribute('role', 'dialog');
  o.setAttribute('aria-modal', 'true');
  o.innerHTML = `<div class="pdfv-bar"><span>${esc(title)}</span><button class="pdfv-x" aria-label="Close">✕ Close</button></div><div class="pdfv-body"><p class="pdfv-msg">Loading…</p></div>`;
  const body = o.querySelector('.pdfv-body');
  const close = () => {
    o.remove();
    document.removeEventListener('keydown', onKey);
    document.body.style.overflow = '';
  };
  const onKey = e => {
    if (e.key === 'Escape') close();
  };
  o.querySelector('.pdfv-x').onclick = close;
  o.addEventListener('click', e => {
    if (e.target === o) close();
  });
  body.addEventListener('contextmenu', e => e.preventDefault());
  document.addEventListener('keydown', onKey);
  document.body.style.overflow = 'hidden';
  document.body.appendChild(o);
  o.querySelector('.pdfv-x').focus();
  try {
    const pdf = await (await loadPdfJs()).getDocument(url).promise;
    body.innerHTML = '';
    const width = Math.min(body.clientWidth - 24, 900),
      dpr = window.devicePixelRatio || 1;
    for (let n = 1; n <= pdf.numPages; n++) {
      const page = await pdf.getPage(n),
        base = page.getViewport({ scale: 1 });
      const vp = page.getViewport({ scale: (width / base.width) * dpr });
      const c = document.createElement('canvas');
      c.width = vp.width;
      c.height = vp.height;
      c.style.width = width + 'px';
      body.appendChild(c);
      await page.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise;
    }
  } catch {
    body.innerHTML = '<p class="pdfv-msg">Could not load this PDF. Please try again later.</p>';
  }
}

/* ---- Render Helpers for Structured Collections ---- */
const sectionPages = {
  about: 'about.html',
  education: 'education.html',
  skills: 'skills.html',
  training: 'training.html',
  research: 'research.html',
  experience: 'experience.html',
  achievements: 'achievements.html',
  ambassador: 'achievements.html',
  certificates: 'certificates.html',
  gallery: 'gallery.html',
  contact: 'contact.html'
};

function renderNav(items) {
  if (!Array.isArray(items) || !items.length) return;
  document.querySelectorAll('[data-nav]').forEach(el => {
    el.innerHTML = items
      .filter(i => !/^\s*javascript:/i.test(i.href || ''))
      .map(i => {
        let h = i.href || '#';
        if (/^#/.test(h)) {
          const id = h.slice(1);
          h = sectionPages[id] ? '/' + sectionPages[id] + h : '/index.html' + h;
        }
        const a = `<a href="${esc(h)}">${esc(i.label)}</a>`;
        return el.dataset.nav === 'li' ? `<li>${a}</li>` : a;
      })
      .join('');
  });
  window.syncActiveNav?.();
}

function renderTimelineItem(item, compact = false) {
  const tags = Array.isArray(item.tags)
    ? item.tags
    : String(item.tags || '')
        .split(',')
        .map(s => s.trim())
        .filter(Boolean);
  const org = item.institution || item.organization || '';
  return `<div class="t-item${item.featured ? ' featured' : ''} reveal in"${item.category ? ` data-cat="${esc(item.category)}"` : ''}>
    <div class="t-card glass">
      <div class="t-meta">
        ${item.dates ? `<span class="t-date"><i class="fa-regular fa-calendar"></i> ${esc(item.dates)}</span>` : ''}
        ${!compact && item.location ? `<span class="t-loc"><i class="fa-solid fa-location-dot"></i> ${esc(item.location)}</span>` : ''}
        ${item.badge ? `<span class="t-eqf">${esc(item.badge)}</span>` : ''}
      </div>
      <h3>${esc(item.title || '')}</h3>
      ${org ? `<h4>${esc(org)}</h4>` : ''}
      ${item.description ? `<p>${esc(item.description)}</p>` : ''}
      ${!compact && tags.length ? `<div class="tag-row">${tags.map(t => `<span>${esc(t)}</span>`).join('')}</div>` : ''}
    </div>
  </div>`;
}

function renderSkillCard(s) {
  return `<div class="skill-card glass reveal in"${s.category ? ` data-cat="${esc(s.category)}"` : ''} data-tilt>
    <div class="skill-top"><i class="${esc(s.icon || 'fa-solid fa-cube')}"></i>${s.badge ? `<span class="skill-cat">${esc(s.badge)}</span>` : ''}</div>
    <h3>${esc(s.title || '')}</h3>
    <p>${esc(s.description || '')}</p>
  </div>`;
}

function renderAchievementCard(a) {
  return `<div class="ach-card glass reveal in" data-tilt>
    <div class="ach-top"><span class="ach-icon"><i class="${esc(a.icon || 'fa-solid fa-trophy')}"></i></span><span class="ach-mark">${esc(a.mark || 'Recognition')}</span></div>
    <h3>${esc(a.title || '')}</h3>
    <p>${esc(a.description || '')}</p>
  </div>`;
}

function renderResearchRows(rows) {
  return rows
    .map(
      r =>
        `<article class="research-row glass reveal in"><div class="research-row-main"><span class="badge">${esc(r.type || 'Research')}</span><h3>${esc(r.title || '')}</h3>${r.description ? `<p>${esc(r.description)}</p>` : ''}</div><div class="research-actions">${safeUrl(r.pdf_url) ? `<button class="btn btn-outline btn-sm" type="button" data-research-pdf="${esc(r.pdf_url)}" data-research-title="${esc(r.title || 'Research paper')}"><i class="fa-regular fa-file-pdf"></i> View PDF</button>` : ''}${safeUrl(r.website) ? `<a class="btn btn-outline btn-sm" href="${esc(r.website)}" target="_blank" rel="noopener noreferrer"><i class="fa-solid fa-arrow-up-right-from-square"></i> Publication</a>` : ''}</div></article>`
    )
    .join('');
}

function applyGlobalProfile(p) {
  if (!p) return;
  if (p.email) window.PORTFOLIO_EMAIL = p.email;
  if (Array.isArray(p.roles) && p.roles.length) window.PORTFOLIO_ROLES = p.roles;

  /* Navbar & Footer Brand */
  document.querySelectorAll('.navbar .logo a').forEach(a => {
    const tagHtml = p.brand_tag ? `<small class="logo-tag">${esc(p.brand_tag)}</small>` : '';
    if (p.brand_name) a.innerHTML = `${esc(p.brand_name)}<span>.</span>${tagHtml}`;
  });
  document.querySelectorAll('.footer-brand .logo a').forEach(a => {
    if (p.brand_name) a.innerHTML = `${esc(p.brand_name)}<span>.</span>`;
  });

  /* Footer Bio, Name, Tagline, Copyright & Admin Link */
  const fBio = document.querySelector('.footer-brand p');
  if (fBio && p.footer_bio) fBio.textContent = p.footer_bio;
  const fName = document.querySelector('.footer-inner h3');
  if (fName && p.footer_name) fName.textContent = p.footer_name;
  const fSub = document.querySelector('.footer-inner .sub');
  if (fSub && p.footer_tagline) fSub.textContent = p.footer_tagline;
  const fRev = document.querySelector('.footer-inner .rev');
  if (fRev) {
    const copyText = p.footer_copy || fRev.textContent.replace(/\s*·\s*Admin.*$/i, '').trim();
    fRev.innerHTML = `${esc(copyText)} · <a href="admin.html" style="color:var(--text-faint);font-weight:500"><i class="fa-solid fa-sliders" style="font-size:.75rem"></i> Admin</a>`;
  }

  /* Update Social Links Across Hero & Footer */
  const socialMap = {
    Email: p.email ? `mailto:${p.email}` : '',
    Phone: p.phone ? `tel:${p.phone}` : '',
    WhatsApp: p.whatsapp || '',
    LinkedIn: p.linkedin || '',
    Facebook: p.facebook || '',
    Instagram: p.instagram || '',
    X: p.twitter || ''
  };
  document.querySelectorAll('.social-row a[aria-label]').forEach(a => {
    const lbl = a.getAttribute('aria-label');
    if (socialMap[lbl]) a.setAttribute('href', safeHref(socialMap[lbl]));
  });
}

async function init() {
  /* Attach subtle Admin link right away even before API responds */
  const fRevInit = document.querySelector('.footer-inner .rev');
  if (fRevInit && !fRevInit.querySelector('a[href="admin.html"]')) {
    fRevInit.innerHTML = `${esc(fRevInit.textContent.trim())} · <a href="admin.html" style="color:var(--text-faint);font-weight:500"><i class="fa-solid fa-sliders" style="font-size:.75rem"></i> Admin</a>`;
  }

  document.querySelectorAll('[data-open-pdf]').forEach(el =>
    el.addEventListener('click', e => {
      e.preventDefault();
      openPdf(el.dataset.openPdf || el.getAttribute('href'), el.dataset.pdfTitle || 'Document');
    })
  );

  const boot = await api.bootstrap();
  if (!boot) return;

  const settings = boot.settings || {};
  const profile = settings.profile || null;
  if (settings.nav?.length) renderNav(settings.nav);
  if (profile) applyGlobalProfile(profile);

  const docs = boot.documents || [];
  const mediaRows = boot.media || [];
  const byKind = kind => mediaRows.filter(m => m.kind === kind);

  /* CV View & Download Buttons */
  document.querySelectorAll('[data-pdf-cat]').forEach(el =>
    el.addEventListener('click', e => {
      e.preventDefault();
      const d = newest(docs.filter(x => x.category === el.dataset.pdfCat));
      if (d) openPdf(d.url, d.title);
      else openPdf(el.getAttribute('href'), 'Md. Sarwar Mahamud — CV');
    })
  );

  document.querySelectorAll('[data-pdf-dl]').forEach(el => {
    const d = newest(docs.filter(x => x.category === el.dataset.pdfDl));
    if (d) el.href = d.url.includes('/upload/') ? d.url.replace('/upload/', '/upload/fl_attachment:Md_Sarwar_Mahamud_CV/') : d.url;
  });

  document.querySelectorAll('[data-docs]').forEach(el => {
    const rows = docs.filter(x => x.category === el.dataset.docs);
    el.innerHTML = rows
      .map(
        d =>
          `<a href="#" class="btn btn-outline" data-url="${esc(d.url)}" data-t="${esc(d.title)}"><i class="fa-regular fa-file-pdf"></i> ${esc(d.title)}</a>${safeUrl(d.link) ? `<a class="btn btn-outline" href="${esc(d.link)}" target="_blank" rel="noopener noreferrer"><i class="fa-solid fa-arrow-up-right-from-square"></i> Website</a>` : ''}`
      )
      .join('');
    el.onclick = e => {
      const a = e.target.closest('a');
      if (a && a.dataset.url) {
        e.preventDefault();
        openPdf(a.dataset.url, a.dataset.t);
      }
    };
  });

  /* Photo Grids & Latest Portraits */
  document.querySelectorAll('[data-grid]').forEach(el => {
    const limit = Number(el.dataset.limit) || 0;
    const rows = byKind(el.dataset.grid);
    if (rows.length) fillGrid(el, limit ? rows.slice(0, limit) : rows, el.dataset.grid);
  });

  document.querySelectorAll('img[data-latest]').forEach(el => {
    const r = newest(byKind(el.dataset.latest));
    if (r) el.src = thumb(r.url, 900);
  });

  /* Page-Specific & Home Structured Hydration */
  const pageSlug = (location.pathname.split('/').pop() || 'index.html').replace(/\.html$/, '') || 'index';

  /* ---------- HOME (index.html) ---------- */
  if (pageSlug === 'index') {
    if (profile) {
      const hero = document.getElementById('top');
      if (hero) {
        const st = hero.querySelector('.status-pill');
        if (st && profile.status_text) st.innerHTML = `<span class="status-dot"></span>${esc(profile.status_text)}`;
        const eb = hero.querySelector('.hero-meta-top .eyebrow');
        if (eb && profile.eyebrow) eb.textContent = profile.eyebrow;
        const h1 = hero.querySelector('h1');
        if (h1 && (profile.first_name || profile.highlight_name)) {
          h1.innerHTML = `${esc(profile.first_name || '')} <span class="text-gradient">${esc(profile.highlight_name || '')}</span>`.trim();
        }
        const lede = hero.querySelector('p.lede');
        if (lede && profile.lede) lede.textContent = profile.lede;
        const heroBg = hero.querySelector('.hero-bg');
        if (heroBg && safeImg(profile.hero_bg_image)) {
          heroBg.style.backgroundImage = `linear-gradient(180deg, rgba(var(--bg-rgb), 0.68) 0%, rgba(var(--bg-rgb), 0.88) 72%, var(--bg) 100%), linear-gradient(90deg, rgba(var(--bg-rgb), 0.92) 0%, rgba(var(--bg-rgb), 0.55) 55%, rgba(var(--bg-rgb), 0.78) 100%), url("${thumb(profile.hero_bg_image, 1800)}")`;
        }
        const pImg = hero.querySelector('img[data-latest="profile"]');
        if (pImg && safeImg(profile.profile_image) && !byKind('profile').length) {
          pImg.src = thumb(profile.profile_image, 900);
        }
        const capSpan = hero.querySelector('.hero-card .cap span');
        const capB = hero.querySelector('.hero-card .cap b');
        if (capSpan && profile.hero_cap_left) capSpan.textContent = profile.hero_cap_left;
        if (capB && profile.hero_cap_right) capB.textContent = profile.hero_cap_right;

        const b1 = hero.querySelector('.floating-badge.top-left');
        if (b1 && profile.badge1_title) {
          b1.innerHTML = `<i class="${esc(profile.badge1_icon || 'fa-solid fa-trophy')}"></i><div><strong>${esc(profile.badge1_title)}</strong><span>${esc(profile.badge1_sub || '')}</span></div>`;
        }
        const b2 = hero.querySelector('.floating-badge.bottom-right');
        if (b2 && profile.badge2_title) {
          b2.innerHTML = `<i class="${esc(profile.badge2_icon || 'fa-solid fa-award')}"></i><div><strong>${esc(profile.badge2_title)}</strong><span>${esc(profile.badge2_sub || '')}</span></div>`;
        }
      }

      /* Home Engineering Bento */
      const homeAbout = document.getElementById('home-about');
      if (homeAbout) {
        const introP = homeAbout.querySelector('.bento-7 p');
        if (introP && profile.bento_intro) introP.textContent = profile.bento_intro;
        const pillarGrid = homeAbout.querySelector('.pillar-grid');
        if (pillarGrid && Array.isArray(profile.pillars) && profile.pillars.length) {
          pillarGrid.innerHTML = profile.pillars
            .map(pl => `<div class="pillar-item"><i class="${esc(pl.icon || 'fa-solid fa-cube')}"></i><div><b>${esc(pl.title)}</b><span>${esc(pl.sub)}</span></div></div>`)
            .join('');
        }
        const compList = homeAbout.querySelector('.comp-list');
        if (compList && Array.isArray(profile.digcomp) && profile.digcomp.length) {
          compList.innerHTML = profile.digcomp
            .map(
              c =>
                `<div class="comp-item"><div class="comp-top"><span>${esc(c.label)}</span><span>${esc(c.level)}</span></div><div class="comp-track"><div class="comp-fill" style="--w:${Math.min(100, Math.max(0, Number(c.pct) || 100))}%"></div></div></div>`
            )
            .join('');
        }
      }

      /* Home CTA Banner */
      const cta = document.querySelector('.cta-banner');
      if (cta) {
        const ce = cta.querySelector('.eyebrow');
        const ch = cta.querySelector('h2');
        const cp = cta.querySelector('p');
        if (ce && profile.cta_eyebrow) ce.textContent = profile.cta_eyebrow;
        if (ch && profile.cta_title) ch.textContent = profile.cta_title;
        if (cp && profile.cta_body) cp.textContent = profile.cta_body;
      }
    }

    /* Home Stats */
    if (boot.stats?.length) {
      const sg = document.querySelector('#stats .stats-grid');
      if (sg) {
        sg.innerHTML = boot.stats
          .map(
            s =>
              `<div class="stat-card"><div class="stat-icon"><i class="${esc(s.icon || 'fa-solid fa-star')}"></i></div><div class="num" data-suffix="${esc(s.suffix ?? '')}" data-target="${Number(s.target) || 0}">0</div><div class="lbl">${esc(s.label || '')}</div></div>`
          )
          .join('');
        window.bindCounters?.(sg);
      }
    }

    /* Home Skills */
    if (boot.skills?.length) {
      const hg = document.querySelector('#home-skills .skills-grid');
      const homeSkills = boot.skills.filter(s => s.show_on_home !== false);
      if (hg && homeSkills.length) hg.innerHTML = homeSkills.slice(0, 8).map(renderSkillCard).join('');
    }

    /* Home Achievements */
    if (boot.achievements?.length) {
      const ag = document.querySelector('#home-achievements .ach-grid');
      const homeAch = boot.achievements.filter(a => a.show_on_home !== false);
      if (ag && homeAch.length) ag.innerHTML = homeAch.slice(0, 6).map(renderAchievementCard).join('');
    }

    /* Home Dual Timelines */
    const dualTimelines = document.querySelectorAll('#home-journey .timeline');
    if (dualTimelines.length === 2) {
      if (boot.education?.length) {
        dualTimelines[0].innerHTML = boot.education.slice(0, 4).map(e => renderTimelineItem(e, true)).join('');
      }
      if (boot.experience?.length) {
        const homeExp = boot.experience.filter(x => x.show_on_home !== false);
        const list = homeExp.length ? homeExp : boot.experience.slice(0, 3);
        dualTimelines[1].innerHTML = list.slice(0, 4).map(e => renderTimelineItem(e, true)).join('');
      }
    }
  }

  /* ---------- ABOUT (about.html) ---------- */
  if (pageSlug === 'about' && profile) {
    const aImg = document.querySelector('img[data-latest="about"]');
    if (aImg && safeImg(profile.about_image) && !byKind('about').length) {
      aImg.src = thumb(profile.about_image, 900);
    }
    const metaBox = document.querySelector('.about-photo-meta');
    if (metaBox && Array.isArray(profile.about_meta) && profile.about_meta.length) {
      metaBox.innerHTML = profile.about_meta.map(m => `<div><small>${esc(m.label)}</small><b>${esc(m.value)}</b></div>`).join('');
    }
    const contentBox = document.querySelector('.about-content');
    if (contentBox) {
      if (Array.isArray(profile.about_paragraphs) && profile.about_paragraphs.length) {
        const oldPs = [...contentBox.querySelectorAll(':scope > p')];
        if (oldPs.length) {
          const anchor = oldPs[0];
          oldPs.slice(1).forEach(p => p.remove());
          anchor.outerHTML = profile.about_paragraphs.map(t => `<p>${esc(t)}</p>`).join('');
        }
      }
      const hlBox = contentBox.querySelector('.about-highlights');
      if (hlBox && Array.isArray(profile.about_highlights) && profile.about_highlights.length) {
        hlBox.innerHTML = profile.about_highlights
          .map(h => `<div class="about-highlight"><i class="${esc(h.icon || 'fa-solid fa-star')}"></i><div><b>${esc(h.title)}</b><span>${esc(h.sub)}</span></div></div>`)
          .join('');
      }
      const langBox = contentBox.querySelector('.lang-grid');
      if (langBox && Array.isArray(profile.languages) && profile.languages.length) {
        langBox.innerHTML = profile.languages
          .map(l => `<div class="lang-card"><h4>${esc(l.name)}</h4><span class="lang-level">${esc(l.level)}</span><p>${esc(l.desc)}</p></div>`)
          .join('');
      }
    }
  }

  /* ---------- EDUCATION (education.html) ---------- */
  if (pageSlug === 'education' && boot.education?.length) {
    const tl = document.querySelector('#education .timeline');
    if (tl) tl.innerHTML = boot.education.map(e => renderTimelineItem(e, false)).join('');
  }

  /* ---------- SKILLS (skills.html) ---------- */
  if (pageSlug === 'skills' && boot.skills?.length) {
    const sc = document.getElementById('skills-catalog');
    if (sc) sc.innerHTML = boot.skills.map(renderSkillCard).join('');
  }

  /* ---------- TRAINING (training.html) ---------- */
  if (pageSlug === 'training' && boot.training?.length) {
    const tl = document.getElementById('training-timeline');
    if (tl) tl.innerHTML = boot.training.map(t => renderTimelineItem(t, false)).join('');
    const allBtn = document.querySelector('[data-filter-target="#training-timeline"] [data-filter="all"]');
    if (allBtn) allBtn.textContent = `All Programs (${boot.training.length})`;
  }

  /* ---------- EXPERIENCE (experience.html) ---------- */
  if (pageSlug === 'experience' && boot.experience?.length) {
    const tl = document.getElementById('exp-timeline');
    if (tl) tl.innerHTML = boot.experience.map(x => renderTimelineItem(x, false)).join('');
    const allBtn = document.querySelector('[data-filter-target="#exp-timeline"] [data-filter="all"]');
    if (allBtn) allBtn.textContent = `All Roles (${boot.experience.length})`;
  }

  /* ---------- ACHIEVEMENTS (achievements.html) ---------- */
  if (pageSlug === 'achievements' && boot.achievements?.length) {
    const ag = document.querySelector('#achievements .ach-grid');
    if (ag) ag.innerHTML = boot.achievements.map(renderAchievementCard).join('');
  }

  /* ---------- RESEARCH (research.html & Home Preview) ---------- */
  if (pageSlug === 'research' && profile?.research_themes?.length) {
    const rg = document.querySelector('#research .research-grid');
    if (rg) {
      rg.innerHTML = profile.research_themes
        .map(rt => `<div class="research-card glass" data-tilt><span class="badge badge-soft">${esc(rt.badge || 'Research Theme')}</span><h3>${esc(rt.title)}</h3><p>${esc(rt.desc)}</p></div>`)
        .join('');
    }
  }

  const researchMount = document.getElementById('research-projects');
  const homeResearchMount = document.getElementById('home-research-preview');
  const projects = boot.research || [];
  if (researchMount) {
    if (projects.length) {
      researchMount.innerHTML = renderResearchRows(projects);
      researchMount.addEventListener('click', e => {
        const b = e.target.closest('[data-research-pdf]');
        if (b) openPdf(b.dataset.researchPdf, b.dataset.researchTitle);
      });
    } else if (!researchMount.children.length) {
      researchMount.innerHTML = '<div class="empty-state glass"><i class="fa-solid fa-flask"></i><h3>Research Reviews &amp; Manuscripts</h3><p>Manage and publish full research papers, PDFs, and DOI links directly from the Admin Research dashboard.</p></div>';
    }
  }
  if (homeResearchMount && projects.length) {
    homeResearchMount.innerHTML = renderResearchRows(projects.slice(0, 3));
    homeResearchMount.addEventListener('click', e => {
      const b = e.target.closest('[data-research-pdf]');
      if (b) openPdf(b.dataset.researchPdf, b.dataset.researchTitle);
    });
  }

  /* ---------- CONTACT (contact.html) ---------- */
  if (pageSlug === 'contact' && boot.contacts?.length) {
    const cg = document.querySelector('#contact .contact-grid');
    if (cg) {
      cg.innerHTML = boot.contacts
        .map(
          c =>
            `<div class="contact-card glass reveal in" data-tilt><i class="${esc(c.icon || 'fa-solid fa-link')}"></i><h3>${esc(c.label || '')}</h3><a href="${esc(safeHref(c.href))}"${/^https?:\/\//i.test(c.href || '') ? ' rel="noopener" target="_blank"' : ''}>${esc(c.display || c.href || '')}</a>${c.copy_value ? `<button type="button" class="copy-btn" data-copy="${esc(c.copy_value)}">Copy</button>` : ''}</div>`
        )
        .join('');
    }
  }

  /* ---------- PAGE CONTENT OVERRIDES (content collection) ---------- */
  const managedPage = (boot.content || []).find(x => x.page === pageSlug);
  if (managedPage) {
    const paragraphs = String(managedPage.body || '')
      .split(/\n\s*\n/)
      .filter(Boolean)
      .map(p => `<p>${esc(p).replace(/\r?\n/g, '<br>')}</p>`)
      .join('');
    const photo = safeUrl(managedPage.image)
      ? `<figure class="managed-image"><img src="${esc(thumb(managedPage.image, 1400))}" alt="${esc(managedPage.headline || pageSlug)}" loading="lazy"></figure>`
      : '';
    if (pageSlug === 'index') {
      const hero = document.getElementById('top');
      if (hero) {
        const h = hero.querySelector('h1');
        if (h && managedPage.headline) h.textContent = managedPage.headline;
        const sub = hero.querySelector('.hero-text p.lede');
        if (sub && managedPage.subtitle) sub.textContent = managedPage.subtitle;
        if (managedPage.body) {
          let body = hero.querySelector('[data-managed-home-copy]');
          if (!body) {
            body = document.createElement('p');
            body.className = 'lede';
            body.dataset.managedHomeCopy = '1';
            hero.querySelector('.hero-text')?.append(body);
          }
          body.textContent = managedPage.body;
        }
        const img = hero.querySelector('img[data-latest="profile"]') || hero.querySelector('img');
        if (img && safeUrl(managedPage.image) && !profile?.profile_image_custom) img.src = thumb(managedPage.image, 900);
      }
    } else {
      const target = document.getElementById(pageSlug);
      if (target) {
        const head = target.querySelector('.section-head');
        if (head) {
          const h = head.querySelector('h2');
          const sub = head.querySelector('p');
          if (h && managedPage.headline) h.textContent = managedPage.headline;
          if (sub && managedPage.subtitle) {
            sub.textContent = managedPage.subtitle;
            sub.hidden = false;
          }
        }
        if (managedPage.body || managedPage.image) {
          const keep = [];
          if (pageSlug === 'research') {
            const el = target.querySelector('#research-projects');
            if (el) keep.push(el);
          }
          if (pageSlug === 'gallery') {
            const el = target.querySelector('[data-grid]');
            if (el) keep.push(el);
          }
          const container = target.querySelector('.container') || target;
          [...container.children].forEach(inner => {
            if (inner.classList?.contains('section-head') || inner.id === 'managed-page-content' || keep.includes(inner) || keep.some(k => inner.contains(k))) return;
            inner.hidden = true;
          });
          let content = target.querySelector('#managed-page-content');
          if (!content) {
            content = document.createElement('div');
            content.id = 'managed-page-content';
            content.className = 'managed-page-layout';
            container.appendChild(content);
          }
          content.innerHTML = `${photo}${paragraphs ? `<article class="managed-copy glass">${paragraphs}</article>` : ''}`;
          for (const el of keep) if (el.parentElement !== content) content.appendChild(el);
        }
      }
    }
  }

  /* ---------- TRAVELS (travels.html) ---------- */
  const tl = document.getElementById('trips');
  if (tl) {
    const trips = boot.travels || [];
    if (!trips.length) {
      tl.innerHTML = '<div class="empty-state glass"><i class="fa-solid fa-compass"></i><h3>Field Visits &amp; Travel Stories</h3><p>No trips have been published yet. Add field visits, site inspections, and travel stories from Admin → Travels.</p></div>';
    } else {
      tl.innerHTML = trips
        .map(
          t =>
            `<article class="trip glass reveal in"><div class="trip-head"><h3>${esc(t.place)}${t.country ? ', ' + esc(t.country) : ''}</h3><span>${t.visited_on ? new Date(t.visited_on).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }) : ''}</span></div>${t.story ? `<p>${esc(t.story)}</p>` : ''}${safeUrl(t.link) ? `<p><a class="btn btn-outline btn-sm" href="${esc(t.link)}" target="_blank" rel="noopener noreferrer"><i class="fa-solid fa-arrow-up-right-from-square"></i> Visit website</a></p>` : ''}<div class="shot-grid" id="g-${t.id}"></div></article>`
        )
        .join('');
      for (const t of trips) {
        const g = document.getElementById('g-' + t.id);
        const tPhotos = mediaRows.filter(m => m.kind === 'travel' && m.ref_id === t.id);
        if (!fillGrid(g, tPhotos, 'trip-' + t.id)) g.remove();
      }
    }
  }

  /* ---------- EXTRA MANAGED SECTIONS (every page) ---------- */
  const mount = document.getElementById('managed-sections');
  if (mount) {
    const rows = (boot.sections || []).filter(s => s.page === pageSlug);
    const ordered = rows.slice().sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0));
    mount.innerHTML = '';
    for (const s of ordered) {
      const article = document.createElement('section');
      article.className = 'managed-section glass reveal in';
      const heading = s.title ? `<h2>${esc(s.title)}</h2>` : '';
      const body = s.body ? `<div class="managed-copy">${esc(s.body).replace(/\r?\n/g, '<br>')}</div>` : '';
      const image = s.image ? `<figure class="managed-image"><img src="${esc(thumb(s.image, 1400))}" alt="${esc(s.title || 'Portfolio image')}" loading="lazy"></figure>` : '';
      article.innerHTML = `${heading}${body}${image}<div class="managed-gallery shot-grid" id="managed-${esc(s.id)}"></div>`;
      mount.appendChild(article);
      const gallery = article.querySelector('.managed-gallery');
      const photos = mediaRows.filter(m => m.kind === 'section' && m.ref_id === s.id);
      if (photos.length) fillGrid(gallery, photos, 'managed-' + s.id);
      else gallery.remove();
    }
    if (!ordered.length) mount.remove();
  }

  /* ---------- CUSTOM STANDALONE PAGES (page.html?slug=...) ---------- */
  const pb = document.getElementById('page-body');
  if (pb) {
    const [p] = await api.list('pages', { slug: new URLSearchParams(location.search).get('slug') || '' });
    document.getElementById('page-title').textContent = p?.title ?? 'Page not found';
    document.title = (p?.title ?? 'Not found') + ' — Md. Sarwar Mahamud';
    pb.innerHTML = p?.body ?? '<p>This page does not exist.</p>';
    if (safeUrl(p?.link)) {
      pb.insertAdjacentHTML(
        'afterend',
        `<p style="text-align:center;margin-top:24px"><a class="btn btn-outline" href="${esc(p.link)}" target="_blank" rel="noopener noreferrer"><i class="fa-solid fa-arrow-up-right-from-square"></i> Visit website</a></p>`
      );
    }
  }
}

init();

