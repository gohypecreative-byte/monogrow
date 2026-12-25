import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      name,
      email,
      phone,
      company,
      commodity,
      product,
      volume,
      destinationPort,
      message,
      source,
    } = body;

    if (!name || !email) {
      return NextResponse.json(
        { error: "Name and email are required." },
        { status: 400 }
      );
    }

    const host = process.env.SMTP_HOST || "smtp.gmail.com";
    const port = Number(process.env.SMTP_PORT || 587);
    const user = process.env.SMTP_USER;
    const pass = process.env.SMTP_PASS;
    const fromEmail = process.env.SMTP_FROM || user || "hello@monagrow.com";
    const toEmail = process.env.SMTP_TO || fromEmail;

    if (!user || !pass) {
      return NextResponse.json(
        { error: "SMTP credentials are not configured on the server." },
        { status: 500 }
      );
    }

    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465, // true for 465, false for 587 (STARTTLS)
      auth: {
        user,
        pass,
      },
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 15000,
    });

    const selectedCommodity = commodity || product || "General Commodity";
    const subjectPrefix = source === "quote-modal" ? "New Quote Request" : "New Website Enquiry";

    await transporter.sendMail({
      from: `"Monagrow Website" <${fromEmail}>`,
      to: toEmail,
      replyTo: email,
      subject: `${subjectPrefix} — ${selectedCommodity} (${name})`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #261c16; border: 1px solid #e6ded4; border-radius: 12px; overflow: hidden;">
          <div style="background: #740707; color: #ffffff; padding: 20px 24px;">
            <h2 style="margin: 0; font-size: 18px;">${subjectPrefix}</h2>
            <p style="margin: 4px 0 0; font-size: 12px; opacity: 0.85;">Monagrow International Wholesale Portal</p>
          </div>
          <div style="padding: 24px; background: #ffffff;">
            <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
              <tr>
                <td style="padding: 8px 0; color: #75675d; width: 140px;"><strong>Name:</strong></td>
                <td style="padding: 8px 0;">${name}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #75675d;"><strong>Company:</strong></td>
                <td style="padding: 8px 0;">${company || "N/A"}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #75675d;"><strong>Email:</strong></td>
                <td style="padding: 8px 0;"><a href="mailto:${email}" style="color: #740707;">${email}</a></td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #75675d;"><strong>Phone:</strong></td>
                <td style="padding: 8px 0;">${phone || "N/A"}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #75675d;"><strong>Commodity:</strong></td>
                <td style="padding: 8px 0;"><strong>${selectedCommodity}</strong></td>
              </tr>
              ${volume ? `
              <tr>
                <td style="padding: 8px 0; color: #75675d;"><strong>Volume:</strong></td>
                <td style="padding: 8px 0;">${volume}</td>
              </tr>` : ""}
              ${destinationPort ? `
              <tr>
                <td style="padding: 8px 0; color: #75675d;"><strong>Destination Port:</strong></td>
                <td style="padding: 8px 0;">${destinationPort}</td>
              </tr>` : ""}
            </table>
            ${message ? `
            <div style="margin-top: 16px; padding-top: 16px; border-top: 1px solid #eee7df;">
              <p style="margin: 0 0 6px; color: #75675d; font-size: 13px;"><strong>Message / Requirements:</strong></p>
              <p style="margin: 0; white-space: pre-wrap; line-height: 1.6; font-size: 14px;">${message}</p>
            </div>` : ""}
          </div>
        </div>
      `,
    });

    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error("SMTP Enquiry Error:", err);
    return NextResponse.json(
      { error: err.message || "Failed to send enquiry email." },
      { status: 500 }
    );
  }
}
