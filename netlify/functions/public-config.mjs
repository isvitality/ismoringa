// netlify/functions/public-config.mjs
// Returns ONLY public, client-safe configuration (never service_role or API secrets).
// Reads app_settings.is_membership_enabled from Supabase when available so the admin
// backend can toggle public signups on/off dynamically without redeploying.

export default async () => {
  const supabaseUrl = Netlify.env.get("SUPABASE_URL") || "";
  const supabaseAnonKey = Netlify.env.get("SUPABASE_ANON_KEY") || "";
  const supabaseServiceKey = Netlify.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
  const siteUrl = Netlify.env.get("SITE_URL") || "https://ismoringa.com";

  let allowPublicSignups = Netlify.env.get("ALLOW_PUBLIC_SIGNUPS") === "true";

  if (supabaseUrl && (supabaseServiceKey || supabaseAnonKey)) {
    try {
      const apiKey = supabaseServiceKey || supabaseAnonKey;
      const res = await fetch(
        `${supabaseUrl.replace(/\/$/, "")}/rest/v1/app_settings?select=is_membership_enabled&limit=1`,
        {
          headers: {
            apikey: apiKey,
            Authorization: `Bearer ${apiKey}`,
          },
        }
      );
      if (res.ok) {
        const rows = await res.json();
        if (Array.isArray(rows) && rows.length > 0 && typeof rows[0].is_membership_enabled === "boolean") {
          allowPublicSignups = rows[0].is_membership_enabled;
        }
      }
    } catch (err) {
      console.warn("Unable to read app_settings from Supabase:", err);
    }
  }

  return new Response(
    JSON.stringify({
      supabaseUrl,
      supabaseAnonKey,
      supabaseConfigured: Boolean(supabaseUrl && supabaseAnonKey),
      allowPublicSignups,
      siteUrl,
    }),
    {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store",
      },
    }
  );
};
