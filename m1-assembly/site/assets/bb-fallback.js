/**
 * Aha Learning Inc. — Brighter Bee Academy Parent/Guardian Handoff Fallback UI
 * Extracted to external script for strict Cloudflare Pages CSP (script-src 'self'; style-src 'self').
 * Enforces D-ARCH-001 Mode B adult guardian confirmation before opening external Sawyer checkout.
 */
(function () {
  'use strict';

  var ALLOWED_SAWYER_HOST = 'www.hisawyer.com';
  var DEFAULT_SAWYER_URL = 'https://www.hisawyer.com/aha-learning-inc';

  function sanitizeSawyerUrl(url) {
    try {
      var parsed = new URL(url || DEFAULT_SAWYER_URL);
      if (parsed.protocol === 'https:' && parsed.hostname === ALLOWED_SAWYER_HOST) {
        return parsed.toString();
      }
    } catch (_err) {
      // Fallback to verified provider URL
    }
    return DEFAULT_SAWYER_URL;
  }

  function initBrighterBeeFallback() {
    var modal = document.getElementById('bb-parent-handoff-modal');
    var programLabel = document.getElementById('bb-handoff-program');
    var confirmBox = document.getElementById('bb-adult-confirm');
    var launchLink = document.getElementById('bb-handoff-launch');
    var closeBtn = document.getElementById('bb-handoff-close');
    var triggers = document.querySelectorAll('.bb-handoff-trigger');

    function syncLaunchState() {
      var ready = Boolean(confirmBox && confirmBox.checked);
      if (launchLink) {
        launchLink.setAttribute('aria-disabled', ready ? 'false' : 'true');
        launchLink.setAttribute('data-handoff-locked', ready ? 'false' : 'true');
      }
    }

    if (confirmBox) {
      confirmBox.addEventListener('change', syncLaunchState);
    }

    if (launchLink) {
      launchLink.addEventListener('click', function (event) {
        if (!confirmBox || !confirmBox.checked) {
          event.preventDefault();
          if (confirmBox && typeof confirmBox.focus === 'function') {
            confirmBox.focus();
          }
        }
      });
    }

    triggers.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var name = btn.getAttribute('data-program-name') || 'Brighter Bee Academy Program';
        var checkoutUrl = sanitizeSawyerUrl(btn.getAttribute('data-checkout-url'));

        if (programLabel) {
          programLabel.textContent = 'Selected Program: ' + name;
        }
        if (launchLink) {
          launchLink.href = checkoutUrl;
        }
        if (confirmBox) {
          confirmBox.checked = false;
        }
        syncLaunchState();

        if (modal && typeof modal.showModal === 'function') {
          modal.showModal();
        } else if (modal) {
          modal.setAttribute('open', 'open');
        }
      });
    });

    if (closeBtn && modal) {
      closeBtn.addEventListener('click', function () {
        if (typeof modal.close === 'function') {
          modal.close();
        } else {
          modal.removeAttribute('open');
        }
      });
    }

    syncLaunchState();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initBrighterBeeFallback);
  } else {
    initBrighterBeeFallback();
  }
})();
