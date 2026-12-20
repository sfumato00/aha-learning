import {
  onRequestGet as receiptGet,
  onRequestOptions as receiptOptions,
  onRequestPost as receiptPost,
} from "../m1-assembly/site/functions/api/receipt.js";

export interface Env {
  RECEIPT_LEDGER_KV?: KVNamespace;
  COORDINATOR_WEBHOOK_URL?: string;
}

interface KVNamespace {
  put(key: string, value: string, options?: { expirationTtl?: number }): Promise<void>;
  get(key: string): Promise<string | null>;
}

const HEALTH_HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
};

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const pathname = url.pathname.replace(/\/+$/, "") || "/";

    if (pathname === "/api/health") {
      console.log(
        JSON.stringify({
          event: "health_check",
          path: pathname,
          method: request.method,
        })
      );
      return new Response(
        JSON.stringify({
          ok: true,
          service: "aha-learning",
          entity: "Ahalearning Inc. (IRS 501(c)(3), EIN 92-2493977)",
          compliance_mode: "NJDPA-A5328-Mode-B-Zero-Ad-Tech",
          release_gates: {
            H1_counsel_signoff: "PENDING_COUNSEL_SIGNOFF",
            H2_financial_binding: "PENDING_OWNER_FINANCIAL_BINDING",
            H3_staging_sentinel: "PASS_100_PERCENT",
            H4_dns_cutover: "PENDING_OWNER_DNS_APPROVAL",
          },
        }),
        { status: 200, headers: HEALTH_HEADERS }
      );
    }

    if (pathname === "/api/receipt") {
      const ctx = { request, env };
      if (request.method === "POST") {
        return receiptPost(ctx);
      }
      if (request.method === "OPTIONS") {
        return receiptOptions();
      }
      return receiptGet();
    }

    return new Response("Not Found", {
      status: 404,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "X-Content-Type-Options": "nosniff",
      },
    });
  },
};
