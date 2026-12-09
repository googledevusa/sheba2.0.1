import nodemailer from 'nodemailer';

function createTransporter() {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.hostinger.com',
    port: Number(process.env.SMTP_PORT || 465),
    secure: Number(process.env.SMTP_PORT || 465) === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

export function generateReferenceCode(prefix = 'INQ') {
  const stamp = Date.now().toString(36).toUpperCase();
  const rand = Math.floor(100 + Math.random() * 900);
  return `${prefix}-${stamp}-${rand}`;
}

export async function sendInquiryEmails({
  referenceCode,
  inquiryType,
  contact,
  summaryRows,
  lang = 'en',
}) {
  const adminEmail =
    process.env.ADMIN_EMAIL || process.env.SMTP_USER || '';
  const fromAddress =
    process.env.MAIL_FROM || process.env.SMTP_USER || 'noreply@example.com';

  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    console.warn('SMTP credentials missing; skipped sending email for', referenceCode);
    return false;
  }

  const transporter = createTransporter();

  const htmlTableRows = summaryRows
    .map(
      (row) => `
        <tr>
          <td style="padding:8px 12px;border:1px solid #e2e8f0;font-weight:600;color:#334155;">${row.label}</td>
          <td style="padding:8px 12px;border:1px solid #e2e8f0;color:#0f172a;">${row.value}</td>
        </tr>`
    )
    .join('');

  // 1. Admin notification mail
  if (adminEmail) {
    await transporter.sendMail({
      from: fromAddress,
      to: adminEmail,
      replyTo: contact.email,
      subject: `[${referenceCode}] New ${inquiryType} Inquiry — ${contact.name}`,
      html: `
        <div style="font-family:Arial,sans-serif;max-width:640px;margin:0 auto;">
          <h2 style="color:#0f172a;">New ${inquiryType} Request (${referenceCode})</h2>
          <p><strong>Name:</strong> ${contact.name}</p>
          <p><strong>Phone / WhatsApp:</strong> ${contact.phone}</p>
          <p><strong>Email:</strong> ${contact.email}</p>
          ${contact.notes ? `<p><strong>Notes:</strong> ${contact.notes}</p>` : ''}
          <table style="width:100%;border-collapse:collapse;margin-top:14px;">
            <tbody>${htmlTableRows}</tbody>
          </table>
        </div>
      `,
    });
  }

  // 2. Customer thank-you & summary mail
  if (contact.email) {
    const isBn = lang === 'bn';
    await transporter.sendMail({
      from: fromAddress,
      to: contact.email,
      subject: isBn
        ? `ধন্যবাদ! আপনার ${inquiryType} রিকোয়েস্ট গৃহীত হয়েছে (${referenceCode})`
        : `Thank You! Your ${inquiryType} Request Received (${referenceCode})`,
      html: `
        <div style="font-family:Arial,sans-serif;max-width:640px;margin:0 auto;">
          <h2 style="color:#1d5ce6;">
            ${
              isBn
                ? `ধন্যবাদ, ${contact.name}!`
                : `Thank You, ${contact.name}!`
            }
          </h2>
          <p>
            ${
              isBn
                ? `আপনার রিকোয়েস্ট রেফারেন্স <strong>${referenceCode}</strong> সংরক্ষণ করা হয়েছে। আমাদের টিম শীঘ্রই আপনার সাথে যোগাযোগ করবে।`
                : `We have saved your request under reference <strong>${referenceCode}</strong>. Our team will contact you shortly.`
            }
          </p>
          <table style="width:100%;border-collapse:collapse;margin-top:14px;">
            <tbody>${htmlTableRows}</tbody>
          </table>
        </div>
      `,
    });
  }

  return true;
}