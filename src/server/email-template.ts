import { BRAND } from "@/lib/brand";

export type Mail = { subject: string; preview: string; heading: string; lines: string[]; code?: string; button?: { label: string; url: string }; small: string };
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const font = "font-family:'Trebuchet MS','Segoe UI',Helvetica,Arial,sans-serif";
const cell = (w: number, h: number, c: string) => `<td width="${w}" height="${h}" style="width:${w}px;height:${h}px;background:${c};font-size:0;line-height:0">&nbsp;</td>`;
// The gift box is table cells, not a picture, because many inboxes hide pictures at first.
const box = `<table role="presentation" cellpadding="0" cellspacing="0" align="center" style="margin:0 auto"><tr><td align="center">
<table role="presentation" cellpadding="0" cellspacing="0"><tr><td width="34" height="24" style="width:34px;height:24px;border:7px solid #fff6e0;border-radius:24px 24px 4px 24px;font-size:0;line-height:0">&nbsp;</td><td width="34" height="24" style="width:34px;height:24px;border:7px solid #ffffff;border-radius:24px 24px 24px 4px;font-size:0;line-height:0">&nbsp;</td></tr></table>
<table role="presentation" cellpadding="0" cellspacing="0"><tr>${cell(62, 28, "#f4573f")}${cell(26, 28, "#ffffff")}${cell(62, 28, "#e8402a")}</tr></table>
<table role="presentation" cellpadding="0" cellspacing="0"><tr>${cell(54, 76, "#e8402a")}${cell(26, 76, "#fff6e0")}${cell(54, 76, "#c92f1b")}</tr></table></td></tr></table>`;

export const mailText = (m: Mail) => [m.heading, ...m.lines, m.code, m.button && `${m.button.label}: ${m.button.url}`, m.small].filter(Boolean).join("\n\n");
export function mailHtml(m: Mail) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${esc(m.subject)}</title></head>
<body style="margin:0;padding:0;background:#ffd02b">
<div style="display:none;max-height:0;overflow:hidden">${esc(m.preview)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#ffd02b"><tr><td align="center" style="padding:28px 14px 36px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px">
<tr><td align="center" style="${font};font-size:24px;font-weight:bold;color:#16130d;padding-bottom:22px">${esc(BRAND)}</td></tr>
<tr><td style="padding-bottom:0">${box}</td></tr>
<tr><td style="background:#ffffff;border-radius:28px;padding:34px 28px 30px;text-align:center">
<h1 style="${font};font-size:30px;line-height:1.15;color:#16130d;margin:0 0 14px">${esc(m.heading)}</h1>
${m.lines.map((l) => `<p style="${font};font-size:17px;line-height:1.5;color:#16130d;margin:0 0 12px">${esc(l)}</p>`).join("\n")}
${m.code ? `<p style="font-family:Consolas,Menlo,monospace;font-size:38px;font-weight:bold;letter-spacing:8px;color:#16130d;background:#ffe99a;border-radius:18px;padding:18px 8px 18px 16px;margin:20px 0 6px">${esc(m.code)}</p>` : ""}
${m.button ? `<table role="presentation" cellpadding="0" cellspacing="0" align="center" style="margin:20px auto 6px"><tr><td style="background:#16130d;border-radius:99px"><a href="${esc(m.button.url)}" style="${font};display:inline-block;padding:17px 36px;font-size:18px;font-weight:bold;color:#ffffff;text-decoration:none">${esc(m.button.label)}</a></td></tr></table>` : ""}
</td></tr>
<tr><td align="center" style="${font};font-size:14px;line-height:1.5;color:#16130d;padding:20px 18px 0">${esc(m.small)}</td></tr>
</table></td></tr></table></body></html>`;
}
