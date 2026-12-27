import nodemailer from "nodemailer";

const clean = (value, max) => (typeof value === "string" ? value.trim().slice(0, max) : "");

export async function POST(request) {
  let data;
  try {
    data = await request.json();
  } catch {
    data = null;
  }
  if (!data || typeof data !== "object") {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }

  // Hidden field that only bots fill in.
  if (data.website) return Response.json({ message: "Success" });

  const name = clean(data.name, 100).replace(/[\r\n]+/g, " ");
  const email = clean(data.email, 200);
  const message = clean(data.message, 5000);

  if (!name || !message || !/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(email)) {
    return Response.json({ error: "Please add your name, a valid email and a message." }, { status: 400 });
  }

  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    console.error("Contact form: SMTP_HOST, SMTP_USER or SMTP_PASS is not set");
    return Response.json({ error: "The form isn't available right now." }, { status: 503 });
  }

  try {
    const port = Number(SMTP_PORT) || 465;
    const transporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port,
      secure: port === 465,
      auth: { user: SMTP_USER, pass: SMTP_PASS },
    });
    await transporter.sendMail({
      from: SMTP_USER,
      to: SMTP_USER,
      replyTo: { name, address: email },
      subject: `Portfolio message from ${name}`,
      text: `Name: ${name}\nEmail: ${email}\n\n${message}`,
    });
    return Response.json({ message: "Success" });
  } catch (error) {
    console.error("Contact form: sending failed", error);
    return Response.json({ error: "Your message didn't send." }, { status: 502 });
  }
}
