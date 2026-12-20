/**
 * Aha Learning Inc. — Learning Peers Compliance & VPC Consent UI
 * Extracted to external script for strict Cloudflare Pages CSP (script-src 'self').
 * Handles:
 *  1. Mandatory Pre-Classroom Verifiable Parental Consent (VPC) & Recording TTL (90-day cap)
 *  2. Downloadable JSON consent audit record
 *  3. Governance Gate H1 (D-LEGAL-002) 18+ Adult Mentor Inquiry validation hold
 */
(function () {
  'use strict';

  function pad2(n) {
    return n < 10 ? '0' + n : String(n);
  }

  function buildRecordId(prefix) {
    var d = new Date();
    var stamp = String(d.getUTCFullYear()) + pad2(d.getUTCMonth() + 1) + pad2(d.getUTCDate());
    var chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    var rand = '';
    for (var i = 0; i < 8; i += 1) {
      rand += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return prefix + '-' + stamp + '-' + rand;
  }

  function initLearningPeersUi() {
    var vpcForm = document.getElementById('lp-vpc-form');
    var vpcError = document.getElementById('vpc-error-box');
    var vpcLocked = document.getElementById('vpc-locked-panel');
    var vpcUnlocked = document.getElementById('vpc-unlocked-panel');
    var vpcSummary = document.getElementById('vpc-receipt-summary');
    var vpcDownloadBtn = document.getElementById('vpc-download-receipt');
    var lastVpcRecord = null;

    if (vpcForm) {
      vpcForm.addEventListener('submit', function (event) {
        event.preventDefault();
        if (vpcError) {
          vpcError.hidden = true;
          vpcError.textContent = '';
        }

        if (!vpcForm.checkValidity()) {
          if (vpcError) {
            vpcError.textContent =
              'Please complete every required Parent/Legal Guardian field, electronic signature, and all five recording consent attestations before unlocking Course Pod classroom scheduling.';
            vpcError.hidden = false;
          }
          return;
        }

        var data = new FormData(vpcForm);
        var nowIso = new Date().toISOString();
        var recordId = buildRecordId('VPC');

        lastVpcRecord = {
          consent_record_id: recordId,
          schema_version: '1.0.0',
          counsel_slot_version: 'H1-PENDING-STAGING',
          parent_guardian: {
            full_name: String(data.get('parent_full_name') || '').trim(),
            relationship: String(data.get('parent_relationship') || 'parent'),
            email: String(data.get('parent_email') || '').trim(),
            phone: String(data.get('parent_phone') || '').trim(),
            jurisdiction: String(data.get('parent_jurisdiction') || '').trim(),
            confirmed_adult_18_plus: true
          },
          student: {
            first_name: String(data.get('student_first_name') || '').trim(),
            age_bracket: String(data.get('student_age_bracket') || 'under_13'),
            grade_level: String(data.get('student_grade_level') || '').trim()
          },
          program_track: String(data.get('program_track') || 'homework_hero_local_na'),
          recording_consent_attestations: {
            acknowledge_100_percent_live_recording: true,
            acknowledge_safeguarding_and_qa_purpose_only: true,
            acknowledge_finite_retention_ttl_and_deletion_rights: true,
            acknowledge_no_ad_tech_or_ai_training_use: true,
            acknowledge_no_unauthorized_redistribution: true,
            electronic_signature_full_name: String(data.get('electronic_signature') || '').trim()
          },
          retention_policy_snapshot: {
            retention_ttl_days: 90,
            indefinite_retention_prohibited: true,
            parent_deletion_request_sla_days: 30,
            auto_purge_enabled: true
          },
          audit_metadata: {
            created_at_utc: nowIso,
            recording_purge_basis: 'session_date_plus_retention_ttl_days',
            storage_processor: 'Course Pod + Ahalearning Inc. Coordinator Vault'
          }
        };

        if (vpcSummary) {
          vpcSummary.textContent =
            'Reference ' +
            recordId +
            ' recorded for guardian ' +
            lastVpcRecord.parent_guardian.full_name +
            ' (Student: ' +
            lastVpcRecord.student.first_name +
            ', Finite Retention Cap: 90 days, Deletion SLA: <= 30 calendar days via Info@ahalearninginc.org).';
        }
        if (vpcLocked) vpcLocked.hidden = true;
        if (vpcUnlocked) vpcUnlocked.hidden = false;
      });
    }

    if (vpcDownloadBtn) {
      vpcDownloadBtn.addEventListener('click', function () {
        if (!lastVpcRecord) {
          return;
        }
        var blob = new Blob([JSON.stringify(lastVpcRecord, null, 2)], { type: 'application/json' });
        var url = URL.createObjectURL(blob);
        var link = document.createElement('a');
        link.href = url;
        link.download = lastVpcRecord.consent_record_id + '.json';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      });
    }

    var tutorForm = document.getElementById('lp-tutor-form');
    var tutorFeedback = document.getElementById('tutor-feedback-box');

    if (tutorForm) {
      tutorForm.addEventListener('submit', function (event) {
        event.preventDefault();
        if (tutorFeedback) tutorFeedback.hidden = true;

        var ageInput = document.getElementById('tutor-age');
        var ageVal = Number(ageInput ? ageInput.value : 0);

        if (ageVal < 18) {
          if (tutorFeedback) {
            tutorFeedback.textContent =
              'Under-18 mentor onboarding is currently paused pending External Licensed Counsel review under Governance Gate H1 (D-LEGAL-002). Please email Info@ahalearninginc.org to be notified when our youth volunteer or W-2 pathway opens.';
            tutorFeedback.hidden = false;
          }
          return;
        }

        if (!tutorForm.checkValidity()) {
          if (tutorFeedback) {
            tutorFeedback.textContent =
              'Please complete all required adult mentor fields and acknowledge Checkr background screening.';
            tutorFeedback.hidden = false;
          }
          return;
        }

        var refId = buildRecordId('MNT');
        if (tutorFeedback) {
          tutorFeedback.textContent =
            'Adult (18+) mentor inquiry prepared (Reference: ' +
            refId +
            '). Please confirm availability with our coordinator at Info@ahalearninginc.org to initiate Checkr screening.';
          tutorFeedback.hidden = false;
        }
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initLearningPeersUi);
  } else {
    initLearningPeersUi();
  }
})();
