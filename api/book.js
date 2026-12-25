// Vercel Serverless Function (Node.js runtime, zero dependencies)
// Sends silent background WhatsApp messages via Meta WhatsApp Cloud API
//
// Required Vercel Environment Variables (Settings -> Environment Variables):
//   WHATSAPP_TOKEN             - Meta System User permanent access token
//   WHATSAPP_PHONE_NUMBER_ID   - Phone number ID from Meta App -> WhatsApp -> API Setup
//
// Optional Vercel Environment Variables:
//   WHATSAPP_OWNER_NUMBER      - Owner WhatsApp number in E.164 digits (default: 919944178327)
//   WHATSAPP_TEMPLATE_OWNER    - Approved Meta template name for owner alerts (4 body params: name, phone, service, notes)
//   WHATSAPP_TEMPLATE_CUSTOMER - Approved Meta template name for customer confirmation (4 body params: name, refId, service, price)
//   WHATSAPP_TEMPLATE_LANG     - Template language code (default: en_US)
//   WHATSAPP_API_VERSION       - Graph API version (default: v21.0)

function normalizePhone(raw) {
  const digits = String(raw || "").replace(/\D/g, "");
  if (!digits) return "";
  if (digits.length === 10) return `91${digits}`;
  if (digits.length === 11 && digits.startsWith("0")) return `91${digits.slice(1)}`;
  return digits;
}

function buildPayload({ to, text, templateName, templateLang, params }) {
  if (templateName) {
    return {
      messaging_product: "whatsapp",
      to,
      type: "template",
      template: {
        name: templateName,
        language: { code: templateLang },
        components: params && params.length
          ? [
              {
                type: "body",
                parameters: params.map((value) => ({
                  type: "text",
                  text: String(value || "-").slice(0, 180)
                }))
              }
            ]
          : undefined
      }
    };
  }

  return {
    messaging_product: "whatsapp",
    recipient_type: "individual",
    to,
    type: "text",
    text: { preview_url: false, body: text }
  };
}

async function sendWhatsAppMessage({ endpoint, token, payload }) {
  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const msg = (data && data.error && data.error.message) || `HTTP ${response.status}`;
    return { ok: false, error: msg };
  }
  return { ok: true, id: data.messages && data.messages[0] ? data.messages[0].id : null };
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  const token = process.env.WHATSAPP_TOKEN;
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const ownerNumber = normalizePhone(process.env.WHATSAPP_OWNER_NUMBER || "919944178327");
  const apiVersion = process.env.WHATSAPP_API_VERSION || "v21.0";
  const templateLang = process.env.WHATSAPP_TEMPLATE_LANG || "en_US";
  const ownerTemplate = process.env.WHATSAPP_TEMPLATE_OWNER || "";
  const customerTemplate = process.env.WHATSAPP_TEMPLATE_CUSTOMER || "";

  if (!token || !phoneNumberId) {
    return res.status(503).json({
      ok: false,
      configured: false,
      error: "WhatsApp Cloud API credentials are not configured in Vercel yet."
    });
  }

  let body = req.body;
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({ ok: false, error: "Invalid JSON payload" });
    }
  }
  body = body || {};

  const name = String(body.name || "").trim().slice(0, 120);
  const phoneRaw = String(body.phone || "").trim();
  const customerNumber = normalizePhone(phoneRaw);
  const email = String(body.email || "").trim().slice(0, 160);
  const service = String(body.service || "Water Wash").trim().slice(0, 120);
  const price = String(body.price || "Custom Quote").trim().slice(0, 80);
  const notes = String(body.notes || "").trim().slice(0, 500);
  const refId = String(body.refId || `PB-${Math.floor(1000 + Math.random() * 9000)}`).slice(0, 20);
  const source = String(body.source || "Booking Request").slice(0, 40);

  if (!name || customerNumber.length < 10) {
    return res.status(400).json({
      ok: false,
      configured: true,
      error: "Please provide a valid name and phone number."
    });
  }

  const endpoint = `https://graph.facebook.com/${apiVersion}/${phoneNumberId}/messages`;

  const ownerLines = [
    `*New ${source} — Perfect Boys Detailing*`,
    `Booking ID: ${refId}`,
    `Name: ${name}`,
    `Phone: ${phoneRaw}`,
    email ? `Email: ${email}` : null,
    `Service: ${service} (${price})`,
    notes ? `Details: ${notes}` : null
  ].filter(Boolean);

  const customerLines = [
    `Hi ${name}, your ${source.toLowerCase()} with *Perfect Boys Detailing* is confirmed!`,
    `Booking ID: ${refId}`,
    `Service: ${service} (${price})`,
    notes ? `Details: ${notes}` : null,
    "",
    "Our team will contact you shortly to confirm your arrival slot.",
    "Hours: 9:00 AM - 6:00 PM | Call: 9944178327 / 6374047436"
  ].filter(Boolean);

  const [ownerResult, customerResult] = await Promise.all([
    sendWhatsAppMessage({
      endpoint,
      token,
      payload: buildPayload({
        to: ownerNumber,
        text: ownerLines.join("\n"),
        templateName: ownerTemplate,
        templateLang,
        params: [name, phoneRaw, `${service} (${price})`, notes || refId]
      })
    }),
    sendWhatsAppMessage({
      endpoint,
      token,
      payload: buildPayload({
        to: customerNumber,
        text: customerLines.join("\n"),
        templateName: customerTemplate,
        templateLang,
        params: [name, refId, service, price]
      })
    })
  ]);

  const anySent = ownerResult.ok || customerResult.ok;
  return res.status(anySent ? 200 : 502).json({
    ok: anySent,
    configured: true,
    refId,
    ownerSent: ownerResult.ok,
    customerSent: customerResult.ok,
    ownerError: ownerResult.ok ? null : ownerResult.error,
    customerError: customerResult.ok ? null : customerResult.error
  });
};
