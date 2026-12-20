/**
 * Aha Learning Inc. — Zero-Tracker Native Schedule Engine (D-ARCH-001 Mode B)
 * NJDPA A5328 Compliance: Renders native HTML schedule cards from /data/schedules.json
 * with ZERO third-party iframes and ZERO ad-tech / remarketing scripts.
 * External Sawyer checkout requires explicit adult Parent/Guardian modal confirmation.
 */
(function () {
  'use strict';

  const SAWYER_DEFAULT_URL = 'https://www.hisawyer.com/aha-learning-inc/schedules';
  const ALLOWED_SAWYER_HOST = 'www.hisawyer.com';

  let catalogCache = null;
  let lastTriggerButton = null;

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function sanitizeExternalUrl(url, fallback) {
    try {
      const parsed = new URL(url || fallback);
      if (parsed.protocol === 'https:' && parsed.hostname === ALLOWED_SAWYER_HOST) {
        return parsed.toString();
      }
    } catch (_err) {
      // Fallback below
    }
    return fallback;
  }

  function resolveCatalogUrls(mount) {
    const candidates = [];
    if (mount && mount.dataset && mount.dataset.scheduleSrc) {
      candidates.push(mount.dataset.scheduleSrc);
    }
    candidates.push('/data/schedules.json');
    try {
      const scriptEl = document.querySelector('script[src*="schedule-engine.js"]');
      if (scriptEl && scriptEl.src) {
        const derived = new URL('../data/schedules.json', scriptEl.src).toString();
        if (!candidates.includes(derived)) {
          candidates.push(derived);
        }
      }
    } catch (_err) {
      // Ignore script URL derivation errors
    }
    candidates.push('./data/schedules.json');
    return candidates;
  }

  async function loadCatalog(mount) {
    if (catalogCache) {
      return catalogCache;
    }
    const urls = resolveCatalogUrls(mount);
    for (const url of urls) {
      try {
        const response = await fetch(url, {
          method: 'GET',
          credentials: 'same-origin',
          headers: { Accept: 'application/json' },
        });
        if (response.ok) {
          const data = await response.json();
          if (data && Array.isArray(data.offerings)) {
            catalogCache = data;
            return catalogCache;
          }
        }
      } catch (_err) {
        // Try next candidate path
      }
    }
    return null;
  }

  function matchesFilter(offering, filterSpec) {
    if (!filterSpec || filterSpec.toLowerCase() === 'all') {
      return true;
    }
    const requested = filterSpec
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);
    if (requested.length === 0 || requested.includes('all')) {
      return true;
    }
    const category = String(offering.category || '').toLowerCase();
    const tags = Array.isArray(offering.tags)
      ? offering.tags.map((t) => String(t).toLowerCase())
      : [];
    return requested.some((f) => category === f || tags.includes(f));
  }

  function getBadgeClass(spotsStatus) {
    if (spotsStatus === 'limited' || spotsStatus === 'bundle') {
      return 'badge badge-gold';
    }
    if (spotsStatus === 'free') {
      return 'badge badge-ok';
    }
    return 'badge';
  }

  function renderCard(offering) {
    const sawyerUrl = sanitizeExternalUrl(offering.sawyer_url, SAWYER_DEFAULT_URL);
    const badgeClass = getBadgeClass(offering.spots_status);
    const siblingChip = offering.sibling_discount_eligible
      ? '<span class="badge badge-gold">10% Sibling Discount</span>'
      : '';
    const zhSubtitle = offering.title_zh
      ? `<p class="schedule-zh" lang="zh-Hans">${escapeHtml(offering.title_zh)}</p>`
      : '';
    const highlightsHtml = Array.isArray(offering.highlights)
      ? `<ul class="schedule-highlights">${offering.highlights
          .map((item) => `<li>${escapeHtml(item)}</li>`)
          .join('')}</ul>`
      : '';
    const partnerLink = offering.partner_url
      ? `<a class="btn btn-outline" href="${escapeHtml(offering.partner_url)}" target="_blank" rel="noopener noreferrer">Course Pod / JJonline</a>`
      : '';

    return `
      <article class="card schedule-card" data-offering-id="${escapeHtml(offering.id)}" data-category="${escapeHtml(offering.category)}" data-tags="${escapeHtml((offering.tags || []).join(','))}">
        <div class="schedule-card-head">
          <div class="schedule-card-badges">
            <span class="badge">${escapeHtml(offering.program_line)}</span>
            <span class="${badgeClass}">${escapeHtml(offering.spots_badge || 'Open')}</span>
            ${siblingChip}
          </div>
          <span class="schedule-price">${escapeHtml(offering.price_display)}</span>
        </div>
        <h3>${escapeHtml(offering.title)}</h3>
        ${zhSubtitle}
        <p>${escapeHtml(offering.description)}</p>
        <ul class="schedule-meta">
          <li><strong>Instructor:</strong> ${escapeHtml(offering.instructor)}</li>
          <li><strong>Grades / Ages:</strong> ${escapeHtml(offering.grade_level)}</li>
          <li><strong>Term &amp; Schedule:</strong> ${escapeHtml(offering.term)} · ${escapeHtml(offering.schedule_summary)}</li>
          <li><strong>Location:</strong> ${escapeHtml(offering.location)}</li>
          <li><strong>Details:</strong> ${escapeHtml(offering.unit_price_display)}</li>
        </ul>
        ${highlightsHtml}
        <div class="schedule-actions">
          <button
            type="button"
            class="btn btn-primary"
            data-sawyer-handoff="true"
            data-offering-id="${escapeHtml(offering.id)}"
            data-offering-title="${escapeHtml(offering.title)}"
            data-offering-price="${escapeHtml(offering.price_display)}"
            data-sibling-eligible="${offering.sibling_discount_eligible ? 'true' : 'false'}"
            data-sawyer-url="${escapeHtml(sawyerUrl)}"
          >
            Register via Sawyer (Parent/Guardian)
          </button>
          ${partnerLink}
          <a class="btn btn-outline" href="/payment">0% Zelle / RMB Payment Guide</a>
        </div>
      </article>
    `;
  }

  function ensureHandoffModal() {
    let backdrop = document.querySelector('[data-handoff-modal="sawyer"]');
    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.className = 'modal-backdrop';
      backdrop.setAttribute('data-handoff-modal', 'sawyer');
      backdrop.setAttribute('role', 'dialog');
      backdrop.setAttribute('aria-modal', 'true');
      backdrop.setAttribute('aria-labelledby', 'sawyer-handoff-title');
      backdrop.hidden = true;
      backdrop.innerHTML = `
        <div class="modal-card">
          <div class="modal-header">
            <span class="badge badge-ok">NJDPA A5328 Mode B · Zero-Tracker Handoff</span>
            <h2 id="sawyer-handoff-title">Parent / Guardian External Registration Handoff</h2>
          </div>
          <p class="modal-selection">
            Selected Offering: <strong id="sawyer-handoff-course">Aha Learning Inc. Program</strong>
            (<span id="sawyer-handoff-price">See Sawyer schedule</span>)
          </p>
          <p id="sawyer-handoff-sibling" class="badge badge-gold" hidden>
            10% Sibling Discount auto-applied in Sawyer checkout
          </p>
          <div class="counsel-lock-banner" data-legal-slot="sawyer_parent_handoff_notice" data-gate="H1">
            <strong>H1 Counsel-Review Notice Slot (Staging Mode):</strong>
            To protect student privacy under NJDPA A5328, Aha Learning pages run with zero third-party advertising trackers or embedded Sawyer iframes. Proceeding opens external registration vendor Sawyer (<code>hisawyer.com/aha-learning-inc</code>) in a new browser tab for adult parent/guardian checkout. Final notice wording is pending External Licensed Counsel sign-off under HARD STOP GATE H1.
          </div>
          <div class="form-field">
            <label for="sawyer-adult-confirm" class="checkbox-label">
              <input type="checkbox" id="sawyer-adult-confirm" />
              <span>
                I confirm that I am an adult parent or legal guardian (18+) registering on behalf of a student, and I understand I am leaving ahalearninginc.org to complete registration on Sawyer.
              </span>
            </label>
          </div>
          <p id="sawyer-handoff-error" class="alert-box" role="alert" hidden>
            Please check the Parent/Guardian confirmation box above before continuing to Sawyer.
          </p>
          <div class="modal-actions">
            <a
              id="sawyer-handoff-continue"
              class="btn btn-gold"
              href="${SAWYER_DEFAULT_URL}"
              target="_blank"
              rel="noopener noreferrer"
              aria-disabled="true"
              data-handoff-locked="true"
            >
              Continue to Sawyer Checkout (New Tab)
            </a>
            <button type="button" class="btn btn-outline" data-handoff-close="true">
              Cancel &amp; Stay on Aha Learning
            </button>
          </div>
        </div>
      `;
      document.body.appendChild(backdrop);
    }

    if (backdrop.dataset.bound === 'true') {
      return backdrop;
    }
    backdrop.dataset.bound = 'true';

    const checkbox = backdrop.querySelector('#sawyer-adult-confirm');
    const continueLink = backdrop.querySelector('#sawyer-handoff-continue');
    const errorEl = backdrop.querySelector('#sawyer-handoff-error');
    const closeBtns = backdrop.querySelectorAll('[data-handoff-close]');

    function syncLockState() {
      const unlocked = Boolean(checkbox && checkbox.checked);
      if (continueLink) {
        continueLink.setAttribute('aria-disabled', unlocked ? 'false' : 'true');
        continueLink.setAttribute('data-handoff-locked', unlocked ? 'false' : 'true');
      }
      if (unlocked && errorEl) {
        errorEl.hidden = true;
      }
    }

    function closeModal() {
      backdrop.hidden = true;
      backdrop.classList.remove('is-open');
      if (lastTriggerButton && typeof lastTriggerButton.focus === 'function') {
        lastTriggerButton.focus();
      }
    }

    if (checkbox) {
      checkbox.addEventListener('change', syncLockState);
    }

    if (continueLink) {
      continueLink.addEventListener('click', (event) => {
        if (!checkbox || !checkbox.checked) {
          event.preventDefault();
          if (errorEl) {
            errorEl.hidden = false;
          }
          if (checkbox) {
            checkbox.focus();
          }
          return;
        }
        // Keep modal clean after launching new tab
        setTimeout(() => closeModal(), 150);
      });
    }

    closeBtns.forEach((btn) => {
      btn.addEventListener('click', closeModal);
    });

    backdrop.addEventListener('click', (event) => {
      if (event.target === backdrop) {
        closeModal();
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !backdrop.hidden) {
        closeModal();
      }
    });

    syncLockState();
    return backdrop;
  }

  function openHandoffModal(triggerBtn) {
    lastTriggerButton = triggerBtn;
    const backdrop = ensureHandoffModal();
    const courseEl = backdrop.querySelector('#sawyer-handoff-course');
    const priceEl = backdrop.querySelector('#sawyer-handoff-price');
    const siblingEl = backdrop.querySelector('#sawyer-handoff-sibling');
    const continueLink = backdrop.querySelector('#sawyer-handoff-continue');
    const checkbox = backdrop.querySelector('#sawyer-adult-confirm');
    const errorEl = backdrop.querySelector('#sawyer-handoff-error');

    const title = triggerBtn.dataset.offeringTitle || 'Aha Learning Inc. Program';
    const price = triggerBtn.dataset.offeringPrice || 'See Sawyer schedule';
    const siblingEligible = triggerBtn.dataset.siblingEligible === 'true';
    const sawyerUrl = sanitizeExternalUrl(triggerBtn.dataset.sawyerUrl, SAWYER_DEFAULT_URL);

    if (courseEl) courseEl.textContent = title;
    if (priceEl) priceEl.textContent = price;
    if (siblingEl) siblingEl.hidden = !siblingEligible;
    if (continueLink) {
      continueLink.href = sawyerUrl;
      continueLink.setAttribute('aria-disabled', 'true');
      continueLink.setAttribute('data-handoff-locked', 'true');
    }
    if (checkbox) {
      checkbox.checked = false;
    }
    if (errorEl) {
      errorEl.hidden = true;
    }

    backdrop.hidden = false;
    backdrop.classList.add('is-open');
    if (checkbox && typeof checkbox.focus === 'function') {
      checkbox.focus();
    }
  }

  function bindStaticFilterFallback(mount) {
    const pills = document.querySelectorAll('[data-filter-pill]');
    if (!pills.length) return;
    pills.forEach((pill) => {
      if (pill.dataset.staticBound === 'true') return;
      pill.dataset.staticBound = 'true';
      pill.addEventListener('click', () => {
        const selected = (pill.dataset.filterPill || 'all').toLowerCase();
        pills.forEach((p) => {
          const active = (p.dataset.filterPill || '').toLowerCase() === selected;
          p.setAttribute('aria-pressed', active ? 'true' : 'false');
          p.classList.toggle('btn-primary', active);
          p.classList.toggle('btn-outline', !active);
        });
        const cards = mount.querySelectorAll('.schedule-card');
        let visibleCount = 0;
        cards.forEach((card) => {
          const cat = (card.dataset.category || '').toLowerCase();
          const tags = (card.dataset.tags || '').toLowerCase().split(',').filter(Boolean);
          const show = selected === 'all' || cat === selected || tags.includes(selected);
          card.hidden = !show;
          if (show) visibleCount += 1;
        });
        const statusEl = document.querySelector('[data-schedule-count]');
        if (statusEl) {
          statusEl.textContent = `Showing ${visibleCount} verified zero-tracker program offerings`;
        }
      });
    });
  }

  function renderMount(mount, catalog, activeFilter) {
    const filtered = catalog.offerings.filter((item) => matchesFilter(item, activeFilter));
    const statusEl = document.querySelector('[data-schedule-count]');
    if (statusEl) {
      statusEl.textContent = `Showing ${filtered.length} verified zero-tracker program offerings`;
    }

    if (filtered.length === 0) {
      mount.innerHTML = `
        <div class="alert-box">
          <strong>No classes currently match this filter.</strong>
          Please select another category or email <a href="mailto:Info@ahalearninginc.org">Info@ahalearninginc.org</a> for cohort placement.
        </div>
      `;
      return;
    }

    const gridClass = mount.dataset.gridClass || 'card-grid card-grid-2';
    mount.innerHTML = `<div class="${escapeHtml(gridClass)}">${filtered.map(renderCard).join('')}</div>`;
  }

  function initFilterPills(mount, catalog, initialFilter) {
    const pills = Array.from(document.querySelectorAll('[data-filter-pill]'));
    if (!pills.length) return;

    function applyFilter(filterKey, updateHistory) {
      const normalized = (filterKey || 'all').toLowerCase();
      pills.forEach((pill) => {
        const isActive = (pill.dataset.filterPill || '').toLowerCase() === normalized;
        pill.setAttribute('aria-pressed', isActive ? 'true' : 'false');
        pill.classList.toggle('btn-primary', isActive);
        pill.classList.toggle('btn-outline', !isActive);
      });
      renderMount(mount, catalog, normalized);
      if (updateHistory && typeof window.history.replaceState === 'function') {
        try {
          const url = new URL(window.location.href);
          if (normalized === 'all') {
            url.searchParams.delete('category');
          } else {
            url.searchParams.set('category', normalized);
          }
          window.history.replaceState({}, '', url.toString());
        } catch (_err) {
          // Ignore non-HTTP history errors
        }
      }
    }

    pills.forEach((pill) => {
      pill.addEventListener('click', () => {
        applyFilter(pill.dataset.filterPill || 'all', true);
      });
    });

    const params = new URLSearchParams(window.location.search);
    const queryCategory = params.get('category');
    const validPillKeys = pills.map((p) => (p.dataset.filterPill || '').toLowerCase());
    const startFilter =
      queryCategory && validPillKeys.includes(queryCategory.toLowerCase())
        ? queryCategory.toLowerCase()
        : initialFilter;

    applyFilter(startFilter, false);
  }

  function bindGlobalHandoffDelegation() {
    document.addEventListener('click', (event) => {
      const trigger = event.target.closest('[data-sawyer-handoff]');
      if (!trigger) return;
      event.preventDefault();
      openHandoffModal(trigger);
    });
  }

  async function initScheduleEngine() {
    const mounts = Array.from(document.querySelectorAll('.schedule-mount[data-schedule-filter]'));
    if (!mounts.length) return;

    ensureHandoffModal();
    bindGlobalHandoffDelegation();

    const catalog = await loadCatalog(mounts[0]);
    mounts.forEach((mount) => {
      const initialFilter = (mount.dataset.scheduleFilter || 'all').toLowerCase();
      if (!catalog) {
        // Offline / file:// fallback: preserve static cards and wire filter pills
        bindStaticFilterFallback(mount);
        return;
      }
      if (mount.dataset.enableFilters === 'true') {
        initFilterPills(mount, catalog, initialFilter);
      } else {
        renderMount(mount, catalog, initialFilter);
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initScheduleEngine);
  } else {
    initScheduleEngine();
  }
})();
