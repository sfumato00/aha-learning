/* ==========================================================================
   Ahalearning Inc. — Unified Site Runtime (Zero-Tracker, Zero-Cookie)
   Provides:
   1. Accessible mobile navigation toggle & active route highlighting
   2. Copyright year floor guard (>= 2027)
   3. Counsel-locked legal slot status hydration from /legal/counsel-slots.json
   4. Interactive bilingual EN/ZH Photo Release Agreement acknowledgment & print flow
   5. Shared accessible modal helper (window.AhaSite)
   ========================================================================== */

(function () {
  "use strict";

  function normalizePath(pathname) {
    if (!pathname) return "/";
    var clean = pathname.replace(/\/index\.html$/i, "/").replace(/\.html$/i, "");
    if (clean.length > 1 && clean.endsWith("/")) {
      clean = clean.slice(0, -1);
    }
    return clean || "/";
  }

  function initNavigation() {
    var toggle = document.querySelector("[data-nav-toggle]");
    var nav = document.getElementById("primary-nav");
    var currentPath = normalizePath(window.location.pathname);

    if (nav) {
      var links = nav.querySelectorAll("a[href]");
      links.forEach(function (link) {
        var href = link.getAttribute("href");
        if (!href || href.startsWith("http") || href.startsWith("mailto:")) return;
        var linkPath = normalizePath(href);
        if (linkPath === currentPath) {
          link.setAttribute("aria-current", "page");
          link.classList.add("is-active");
        }
      });
    }

    if (toggle && nav) {
      toggle.addEventListener("click", function () {
        var isOpen = nav.classList.toggle("is-open");
        toggle.setAttribute("aria-expanded", String(isOpen));
      });

      document.addEventListener("keydown", function (event) {
        if (event.key === "Escape" && nav.classList.contains("is-open")) {
          nav.classList.remove("is-open");
          toggle.setAttribute("aria-expanded", "false");
          toggle.focus();
        }
      });

      window.addEventListener("resize", function () {
        if (window.innerWidth > 980 && nav.classList.contains("is-open")) {
          nav.classList.remove("is-open");
          toggle.setAttribute("aria-expanded", "false");
        }
      });
    }
  }

  function initCopyrightYear() {
    var floorYear = 2027;
    var computedYear = Math.max(floorYear, new Date().getFullYear());
    var yearNodes = document.querySelectorAll("[data-current-year]");
    yearNodes.forEach(function (node) {
      node.textContent = String(computedYear);
    });
  }

  function initCounselSlotMetadata() {
    var slotElements = document.querySelectorAll("[data-counsel-slot]");
    if (!slotElements.length || typeof window.fetch !== "function") return;

    window
      .fetch("/legal/counsel-slots.json", {
        credentials: "same-origin",
        headers: { Accept: "application/json" }
      })
      .then(function (response) {
        if (!response.ok) return null;
        return response.json();
      })
      .then(function (registry) {
        if (!registry || !registry.slots) return;

        slotElements.forEach(function (el) {
          var slotKey = el.getAttribute("data-counsel-slot");
          var slot = registry.slots[slotKey];
          if (!slot) return;

          el.setAttribute("data-counsel-lock", slot.lock_state || "H1-PENDING");

          var statusNode = el.querySelector("[data-slot-status]");
          if (statusNode) {
            statusNode.textContent =
              slot.status === "APPROVED_BY_COUNSEL"
                ? "Approved by External Licensed Counsel"
                : "Pending External Licensed Counsel Sign-Off (Gate H1)";
          }

          var decisionNode = el.querySelector("[data-slot-decision]");
          if (decisionNode && slot.decision_id) {
            decisionNode.textContent = slot.decision_id;
          }

          var approvedContainer = el.querySelector("[data-slot-approved-body]");
          if (approvedContainer && slot.status === "APPROVED_BY_COUNSEL" && slot.approved_text_en) {
            approvedContainer.textContent = slot.approved_text_en;
            approvedContainer.hidden = false;
          }
        });
      })
      .catch(function () {
        // Static HTML shell remains fully readable without JavaScript or JSON fetch.
      });
  }

  function initPhotoReleaseWorkflow() {
    var langButtons = document.querySelectorAll("[data-lang-switch]");
    var pairs = document.querySelectorAll(".bilingual-pair");

    if (langButtons.length && pairs.length) {
      langButtons.forEach(function (button) {
        button.addEventListener("click", function () {
          var mode = button.getAttribute("data-lang-switch") || "both";
          langButtons.forEach(function (btn) {
            var active = btn === button;
            btn.setAttribute("aria-pressed", String(active));
            btn.classList.toggle("is-active", active);
          });
          pairs.forEach(function (pair) {
            pair.setAttribute("data-lang-view", mode);
          });
        });
      });
    }

    var printButtons = document.querySelectorAll("[data-print-agreement]");
    printButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        window.print();
      });
    });

    var form = document.getElementById("photo-release-form");
    if (!form) return;

    var dateInput = document.getElementById("agreement-date");
    if (dateInput && !dateInput.value) {
      var today = new Date();
      var yyyy = today.getFullYear();
      var mm = String(today.getMonth() + 1).padStart(2, "0");
      var dd = String(today.getDate()).padStart(2, "0");
      dateInput.value = yyyy + "-" + mm + "-" + dd;
    }

    var errorBanner = document.getElementById("agreement-error");
    var receiptPanel = document.getElementById("agreement-receipt");
    var receiptDetails = document.getElementById("agreement-receipt-details");

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      var guardianName = (form.elements.guardianName.value || "").trim();
      var guardianEmail = (form.elements.guardianEmail.value || "").trim();
      var studentName = (form.elements.studentName.value || "").trim();
      var programTrack = (form.elements.programTrack.value || "").trim();
      var signatureName = (form.elements.signatureName.value || "").trim();
      var signedDate = (form.elements.agreementDate.value || "").trim();
      var consentChoiceEl = form.querySelector('input[name="consentChoice"]:checked');
      var ackAdult = form.elements.ackAdult.checked;
      var ackVoluntary = form.elements.ackVoluntary.checked;
      var ackGovernance = form.elements.ackGovernance.checked;

      var missing = [];
      if (!guardianName) missing.push("Parent / Legal Guardian full name");
      if (!guardianEmail || guardianEmail.indexOf("@") === -1) missing.push("valid parent email");
      if (!studentName) missing.push("Student full name");
      if (!programTrack) missing.push("program selection");
      if (!consentChoiceEl) missing.push("photo consent election (Opt-In or Opt-Out)");
      if (!ackAdult || !ackVoluntary || !ackGovernance) {
        missing.push("all three parent/guardian acknowledgment checkboxes");
      }
      if (!signatureName) missing.push("typed electronic signature");
      if (!signedDate) missing.push("date");

      if (missing.length > 0) {
        if (errorBanner) {
          errorBanner.textContent = "Please complete: " + missing.join(", ") + ".";
          errorBanner.hidden = false;
        }
        if (receiptPanel) receiptPanel.hidden = true;
        return;
      }

      if (errorBanner) errorBanner.hidden = true;

      var choiceText =
        consentChoiceEl.value === "grant"
          ? "OPT-IN — Limited nonprofit educational & community media permission granted"
          : "OPT-OUT — Public promotional photo/video declined (program participation unaffected)";

      var refCode =
        "AHA-PR-" +
        signedDate.replace(/-/g, "") +
        "-" +
        String(Math.floor(1000 + Math.random() * 9000));

      if (receiptDetails) {
        receiptDetails.textContent = "";
        var rows = [
          ["Reference ID", refCode],
          ["Parent / Guardian", guardianName + " (" + guardianEmail + ")"],
          ["Student", studentName],
          ["Program Track", programTrack],
          ["Media Election", choiceText],
          ["Electronic Signature", signatureName + " on " + signedDate],
          ["Governance State", "Staging Shell — Binding legal copy locked pending Gate H1 Counsel Sign-Off"]
        ];
        rows.forEach(function (pair) {
          var item = document.createElement("li");
          var strong = document.createElement("strong");
          strong.textContent = pair[0] + ": ";
          item.appendChild(strong);
          item.appendChild(document.createTextNode(pair[1]));
          receiptDetails.appendChild(item);
        });
      }

      if (receiptPanel) {
        receiptPanel.hidden = false;
        receiptPanel.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    });
  }

  function initSharedModalHelpers() {
    document.addEventListener("keydown", function (event) {
      if (event.key !== "Escape") return;
      var openBackdrops = document.querySelectorAll(".modal-backdrop:not([hidden])");
      openBackdrops.forEach(function (backdrop) {
        backdrop.hidden = true;
      });
    });

    window.AhaSite = {
      openModal: function (modalId) {
        var modal = document.getElementById(modalId);
        if (!modal) return;
        modal.hidden = false;
        var focusTarget = modal.querySelector("button, a, input, [tabindex]");
        if (focusTarget) focusTarget.focus();
      },
      closeModal: function (modalId) {
        var modal = document.getElementById(modalId);
        if (!modal) return;
        modal.hidden = true;
      }
    };
  }

  function boot() {
    initNavigation();
    initCopyrightYear();
    initCounselSlotMetadata();
    initPhotoReleaseWorkflow();
    initSharedModalHelpers();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
