import nodemailer from 'nodemailer';

export const runtime = 'nodejs';

const esc = (v) =>
    String(v ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');

const clean = (v, max = 2000) => String(v ?? '').trim().slice(0, max);

const EMAIL_RE = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,12}$/;

const FIELDS = [
    ['fullName', 'Full Name'],
    ['businessName', 'Business / Organization'],
    ['phoneNumber', 'Phone'],
    ['email', 'Email'],
    ['projectType', 'Project Type'],
    ['budget', 'Budget'],
    ['businessOnline', 'Runs business online'],
    ['startTiming', 'Start timing'],
    ['scheduleMeeting', 'Discovery call'],
    ['meetingDate', 'Meeting date'],
    ['additionalMessage', 'Message'],
];

async function verifyRecaptcha(token) {
    const secret = process.env.RECAPTCHA_SECRET_KEY;
    if (!secret) return true; // verification disabled when no secret is set
    if (!token) return false;
    try {
        const res = await fetch('https://www.google.com/recaptcha/api/siteverify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: new URLSearchParams({ secret, response: token }),
        });
        const data = await res.json();
        return Boolean(data.success) && (data.score ?? 1) >= 0.3;
    } catch {
        return false;
    }
}

export async function POST(request) {
    let body;
    try {
        body = await request.json();
    } catch {
        return Response.json({ success: false, message: 'Invalid request' }, { status: 400 });
    }

    // Honeypot-style silent accept for bots
    if (body.botcheck) return Response.json({ success: true });

    const data = {};
    for (const [key] of FIELDS) data[key] = clean(body[key], key === 'additionalMessage' ? 5000 : 300);

    if (!data.fullName || !EMAIL_RE.test(data.email)) {
        return Response.json(
            { success: false, message: 'Name and a valid email are required' },
            { status: 400 }
        );
    }

    if (!(await verifyRecaptcha(body.recaptcha_response))) {
        return Response.json({ success: false, message: 'Spam check failed' }, { status: 400 });
    }

    const {
        SMTP_HOST = 'smtp.zoho.com',
        SMTP_PORT = '465',
        SMTP_USER,
        SMTP_PASS,
        MAIL_FROM = 'Akanda.Dev <noreply@akanda.dev>',
        MAIL_TO = 'info@akanda.dev',
    } = process.env;

    if (!SMTP_USER || !SMTP_PASS) {
        console.error('SMTP_USER / SMTP_PASS are not configured');
        return Response.json({ success: false, message: 'Mail not configured' }, { status: 500 });
    }

    const port = Number(SMTP_PORT);
    const transporter = nodemailer.createTransport({
        host: SMTP_HOST,
        port,
        secure: port === 465,
        auth: { user: SMTP_USER, pass: SMTP_PASS },
    });

    const rows = FIELDS.filter(([k]) => data[k]);
    const text = rows.map(([k, label]) => `${label}: ${data[k]}`).join('\n');
    const html = `<table cellpadding="6" style="font-family:Arial,sans-serif;font-size:14px;border-collapse:collapse">${rows
        .map(
            ([k, label]) =>
                `<tr><td style="font-weight:bold;vertical-align:top">${esc(label)}</td><td>${esc(data[k]).replace(/\n/g, '<br>')}</td></tr>`
        )
        .join('')}</table>`;

    try {
        await transporter.sendMail({
            from: MAIL_FROM,
            to: MAIL_TO,
            replyTo: `"${data.fullName.replace(/"/g, '')}" <${data.email}>`,
            subject: `New project inquiry from ${data.fullName}`,
            text,
            html,
        });
        return Response.json({ success: true });
    } catch (error) {
        console.error('Contact mail error:', error);
        return Response.json({ success: false, message: 'Could not send message' }, { status: 500 });
    }
}
