// netlify/functions/lead-bridge.mjs
// Serverless lead bridge: forwards I.S Moringa email & SMS signups to
// I.S Opportunity Hunter (geotapsites.com), I.S Omni Operations (optional),
// and Supabase (optional).

const jsonResponse = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });

function normalizePhone(raw) {
  if (!raw || typeof raw !== "string") return "";
  const trimmed = raw.trim();
  if (!trimmed) return "";
  const digits = trimmed.replace(/\D/g, "");
  if (digits.length === 10) return `+1${digits}`;
  if (digits.length === 11 && digits.startsWith("1")) return `+${digits}`;
  return trimmed.startsWith("+") ? `+${digits}` : digits;
}

export default async (req, context) => {
  if (req.method !== "POST") {
    return jsonResponse({ ok: false, error: "Method not allowed" }, 405);
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return jsonResponse({ ok: false, error: "Invalid JSON payload" }, 400);
  }

  // Honeypot spam guard
  if (body["bot-field"]) {
    return jsonResponse({ ok: true, skipped: true });
  }

  const full_name = String(body.full_name || body.name || "").trim();
  const email = String(body.email || "").trim().toLowerCase();
  const phone = normalizePhone(body.phone || "");
  const sms_opt_in = Boolean(body.sms_opt_in && phone);
  const email_opt_in = body.email_opt_in !== false;
  const source = String(body.source || "web").trim().slice(0, 64);
  const campaign = String(body.campaign || "ismoringa_app_coming_soon").trim().slice(0, 128);
  const interest = String(body.interest || "Lightbearer Adventures Web App").trim().slice(0, 160);
  const page_url = String(body.page_url || "").trim().slice(0, 300);

  if (!full_name || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return jsonResponse({ ok: false, error: "Valid name and email are required." }, 400);
  }

  const tags = ["ismoringa", "app-waitlist"];
  if (source === "qr") tags.push("qr-code");
  if (sms_opt_in) tags.push("sms-opt-in");
  if (email_opt_in) tags.push("email-opt-in");

  const leadPayload = {
    project: "ismoringa",
    event: "lead.created",
    full_name,
    email,
    phone: phone || null,
    sms_opt_in,
    email_opt_in,
    source,
    campaign,
    interest,
    tags,
    submitted_at: new Date().toISOString(),
    metadata: {
      page_url,
      geo: context?.geo
        ? {
            city: context.geo.city || null,
            subdivision: context.geo.subdivision?.code || null,
            country: context.geo.country?.code || null,
          }
        : null,
      site_id: context?.site?.id || null,
      site_url: context?.site?.url || null,
    },
  };

  const results = {
    opportunity_hunter: "not_configured",
    omni_operations: "not_configured",
    supabase: "not_configured",
  };

  const tasks = [];

  // 1. Bridge to I.S Opportunity Hunter (geotapsites.com)
  const ohWebhookUrl = Netlify.env.get("OPPORTUNITY_HUNTER_WEBHOOK_URL");
  const ohApiKey = Netlify.env.get("OPPORTUNITY_HUNTER_API_KEY");
  if (ohWebhookUrl) {
    tasks.push(
      (async () => {
        try {
          const headers = {
            "Content-Type": "application/json",
            "X-Bridge-Source": "ismoringa",
          };
          if (ohApiKey) {
            headers["X-Bridge-Secret"] = ohApiKey;
            headers["Authorization"] = `Bearer ${ohApiKey}`;
          }
          const res = await fetch(ohWebhookUrl, {
            method: "POST",
            headers,
            body: JSON.stringify(leadPayload),
          });
          results.opportunity_hunter = res.ok ? "delivered" : `http_${res.status}`;
        } catch (err) {
          console.error("Opportunity Hunter bridge error:", err);
          results.opportunity_hunter = "error";
        }
      })()
    );
  }

  // 2. Optional bridge to I.S Omni Operations factory webhook
  const omniWebhookUrl = Netlify.env.get("OMNI_OPERATIONS_WEBHOOK_URL");
  const omniApiKey = Netlify.env.get("OMNI_OPERATIONS_API_KEY");
  if (omniWebhookUrl) {
    tasks.push(
      (async () => {
        try {
          const headers = {
            "Content-Type": "application/json",
            "X-Bridge-Source": "ismoringa",
          };
          if (omniApiKey) {
            headers["X-Bridge-Secret"] = omniApiKey;
            headers["Authorization"] = `Bearer ${omniApiKey}`;
          }
          const res = await fetch(omniWebhookUrl, {
            method: "POST",
            headers,
            body: JSON.stringify(leadPayload),
          });
          results.omni_operations = res.ok ? "delivered" : `http_${res.status}`;
        } catch (err) {
          console.error("Omni Operations bridge error:", err);
          results.omni_operations = "error";
        }
      })()
    );
  }

  // 3. Optional persistence to Supabase REST API
  const supabaseUrl = Netlify.env.get("SUPABASE_URL");
  const supabaseServiceKey = Netlify.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const supabaseTable = Netlify.env.get("SUPABASE_LEADS_TABLE") || "ismoringa_leads";
  if (supabaseUrl && supabaseServiceKey) {
    tasks.push(
      (async () => {
        try {
          const res = await fetch(`${supabaseUrl.replace(/\/$/, "")}/rest/v1/${supabaseTable}`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              apikey: supabaseServiceKey,
              Authorization: `Bearer ${supabaseServiceKey}`,
              Prefer: "return=minimal",
            },
            body: JSON.stringify({
              full_name: leadPayload.full_name,
              email: leadPayload.email,
              phone: leadPayload.phone,
              sms_opt_in: leadPayload.sms_opt_in,
              email_opt_in: leadPayload.email_opt_in,
              source: leadPayload.source,
              campaign: leadPayload.campaign,
              interest: leadPayload.interest,
              tags: leadPayload.tags,
              metadata: leadPayload.metadata,
            }),
          });
          results.supabase = res.ok ? "stored" : `http_${res.status}`;
        } catch (err) {
          console.error("Supabase lead insert error:", err);
          results.supabase = "error";
        }
      })()
    );
  }

  await Promise.all(tasks);

  return jsonResponse({
    ok: true,
    lead: {
      email: leadPayload.email,
      sms_opt_in: leadPayload.sms_opt_in,
      source: leadPayload.source,
      tags: leadPayload.tags,
    },
    bridged: results,
  });
};
