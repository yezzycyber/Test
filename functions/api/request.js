// Cloudflare Pages Function: POST /api/request
// Required Cloudflare environment variables:
// SUPABASE_URL
// SUPABASE_SERVICE_ROLE_KEY (Secret)
// Optional email notification variables:
// RESEND_API_KEY (Secret)
// OWNER_EMAIL
// RESEND_FROM_EMAIL
//
// Never put the Supabase service-role key in browser JavaScript or HTML.

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store"
    }
  });

const clean = (value, max = 5000) =>
  typeof value === "string" ? value.trim().slice(0, max) : "";

export async function onRequestPost({ request, env }) {
  try {
    const contentType = request.headers.get("content-type") || "";
    if (!contentType.includes("application/json")) {
      return json({ ok: false, error: "Please submit the form using the website." }, 415);
    }

    const body = await request.json();

    // Honeypot: bots may fill this hidden field. Return a quiet success.
    if (clean(body.website, 200)) {
      return json({ ok: true, saved: true, emailSent: false });
    }

    const record = {
      name: clean(body.name, 120),
      phone: clean(body.phone, 40),
      email: clean(body.email, 254).toLowerCase(),
      property_type: clean(body.property_type, 80) || null,
      service: clean(body.service, 120),
      address: clean(body.address, 300),
      timeframe: clean(body.timeframe, 100) || null,
      contact_preference: clean(body.contact_preference, 80) || null,
      message: clean(body.message, 5000) || null
    };

    if (!record.name || !record.phone || !record.email || !record.service || !record.address) {
      return json({ ok: false, error: "Please complete all required fields." }, 400);
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(record.email)) {
      return json({ ok: false, error: "Please enter a valid email address." }, 400);
    }

    if (!body.consent) {
      return json({ ok: false, error: "Please agree to be contacted about this request." }, 400);
    }

    const supabaseUrl = (env.SUPABASE_URL || "").replace(/\/+$/, "");
    const serviceKey = env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !serviceKey) {
      console.error("Missing Supabase configuration.");
      return json({ ok: false, error: "The request system is not configured yet. Please try again later." }, 500);
    }

    const dbResponse = await fetch(`${supabaseUrl}/rest/v1/service_requests`, {
      method: "POST",
      headers: {
        "apikey": serviceKey,
        "Authorization": `Bearer ${serviceKey}`,
        "Content-Type": "application/json",
        "Prefer": "return=minimal"
      },
      body: JSON.stringify(record)
    });

    if (!dbResponse.ok) {
      const detail = await dbResponse.text();
      console.error("Supabase insert failed:", dbResponse.status, detail);
      return json({ ok: false, error: "We could not save your request. Please try again later." }, 502);
    }

    let emailSent = false;

    if (env.RESEND_API_KEY) {
      const ownerEmail = env.OWNER_EMAIL || "yezzy118@gmail.com";
      const fromEmail = env.RESEND_FROM_EMAIL || "Toronto Restoration Website <onboarding@resend.dev>";

      const emailText = [
        "A new restoration service request was submitted.",
        "",
        `Name: ${record.name}`,
        `Phone: ${record.phone}`,
        `Email: ${record.email}`,
        `Property type: ${record.property_type || "Not provided"}`,
        `Service: ${record.service}`,
        `Address: ${record.address}`,
        `Timeframe: ${record.timeframe || "Not provided"}`,
        `Preferred contact: ${record.contact_preference || "Not provided"}`,
        "",
        "Message:",
        record.message || "No additional message."
      ].join("\n");

      try {
        const mailResponse = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${env.RESEND_API_KEY}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            from: fromEmail,
            to: [ownerEmail],
            subject: `New service request: ${record.service}`,
            text: emailText,
            reply_to: record.email
          })
        });

        if (mailResponse.ok) {
          emailSent = true;
        } else {
          console.error("Resend email failed:", mailResponse.status, await mailResponse.text());
        }
      } catch (mailError) {
        console.error("Resend request error:", mailError);
      }
    }

    return json({ ok: true, saved: true, emailSent });
  } catch (error) {
    console.error("Request handler error:", error);
    return json({ ok: false, error: "An unexpected error occurred. Please try again." }, 500);
  }
}

export async function onRequest({ request, next }) {
  if (request.method !== "POST") {
    return json({ ok: false, error: "Method not allowed." }, 405);
  }
  return next();
}
