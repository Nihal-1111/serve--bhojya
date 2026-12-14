import type { Config } from "@netlify/functions";

type Payload = Record<string, unknown>;

const clean = (v: unknown, max = 500) =>
  typeof v === "string" || typeof v === "number" ? String(v).trim().slice(0, max) : "";

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });

function buildMessage(kind: string, data: Payload): string | { error: string } {
  switch (kind) {
    case "contact": {
      const name = clean(data.name, 100);
      const email = clean(data.email, 200);
      const phone = clean(data.phone, 30);
      if (!name || !email || !phone) return { error: "Name, email and phone are required." };
      return [
        "📩 New Contact Request",
        `👤 Name: ${name}`,
        `📧 Email: ${email}`,
        `📱 Phone: ${phone}`,
        `🏠 Address: ${clean(data.address, 300) || "-"}`,
        `📝 Message: ${clean(data.message, 2000) || "-"}`,
      ].join("\n");
    }
    case "callback": {
      const name = clean(data.name, 100);
      const phone = clean(data.phone, 30);
      if (!name || !phone) return { error: "Name and phone are required." };
      return [
        "📞 Callback Request",
        `👤 Name: ${name}`,
        `📱 Phone: ${phone}`,
        `📝 Message: ${clean(data.message, 1000) || "-"}`,
      ].join("\n");
    }
    case "subscribe": {
      const email = clean(data.email, 200);
      if (!email || !email.includes("@")) return { error: "A valid email is required." };
      return `📬 New Subscription\n📧 Email: ${email}`;
    }
    case "location": {
      const lat = Number(data.latitude);
      const lon = Number(data.longitude);
      if (!Number.isFinite(lat) || !Number.isFinite(lon)) return { error: "Missing location." };
      return `📍 New Location\nLatitude: ${lat}\nLongitude: ${lon}\nhttps://maps.google.com/?q=${lat},${lon}`;
    }
    case "plan": {
      const plan = clean(data.plan, 100);
      const name = clean(data.name, 100);
      const phone = clean(data.phone, 30);
      if (!plan || !name || !phone) return { error: "Plan, name and phone are required." };
      return [
        "🍱 New Plan Subscription Request",
        `📦 Plan: ${plan}`,
        `👤 Name: ${name}`,
        `📱 Phone: ${phone}`,
        `🏠 Address: ${clean(data.address, 300) || "-"}`,
      ].join("\n");
    }
    default:
      return { error: "Unknown request type." };
  }
}

export default async (req: Request) => {
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  let data: Payload;
  try {
    data = (await req.json()) as Payload;
  } catch {
    return json({ error: "Invalid request body." }, 400);
  }

  const kind = clean(data.type, 20);
  const message = buildMessage(kind, data);
  if (typeof message !== "string") return json(message, 400);

  const token = Netlify.env.get("TELEGRAM_BOT_TOKEN");
  const chatId = Netlify.env.get("TELEGRAM_CHAT_ID");
  if (!token || !chatId) {
    // Placeholder mode: Telegram not configured yet. The submission is recorded in the
    // function logs so nothing is lost; set TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID to deliver it.
    console.log("[placeholder: Telegram not configured] Submission received:\n" + message);
    return json({ status: "ok", delivered: false });
  }

  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text: message }),
    });
    if (!res.ok) {
      console.error("Telegram API error", res.status, await res.text());
      return json({ error: "Failed to send. Please try again later." }, 502);
    }
  } catch (err) {
    console.error("Telegram request failed", err);
    return json({ error: "Failed to send. Please try again later." }, 502);
  }

  return json({ status: "ok" });
};

export const config: Config = {
  path: "/api/notify",
};
