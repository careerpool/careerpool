// Receives an email from the CareerPool page and saves it in the Google Sheet.
// It runs on Vercel's server, so no browser (Safari, Messenger, ...) can block it.

const SHEET_URL =
  "https://script.google.com/macros/s/AKfycbw1b0BxVjzrNTjtV2Rk5P6Olhe7uOdKnET0CMPj-_96BIP35PoCDg4ZZJeA0meUOG5K/exec";

module.exports = async (req, res) => {
  if (req.method !== "POST") {
    return res.status(405).json({ ok: false });
  }

  let body = req.body || {};
  if (typeof body === "string") {
    try { body = JSON.parse(body); } catch (e) { body = {}; }
  }

  const email = String(body.email || "").trim().toLowerCase();
  const source = body.source === "qr" ? "qr" : "direct";

  if (email.length > 200 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ ok: false });
  }

  try {
    const response = await fetch(SHEET_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ email: email, source: source }).toString(),
      redirect: "follow",
    });
    if (!response.ok) throw new Error("Sheet answered " + response.status);
    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error(err);
    return res.status(502).json({ ok: false });
  }
};
