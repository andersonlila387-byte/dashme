import { UserError } from "./errors";

const INVISIBLE = /[\u0000-\u0008\u000b-\u001f\u007f\u200b\u200e\u200f\u202a-\u202e\u2060-\u2069\ufeff]/g;
const LINK = /(https?:\/\/|www\.|\b[a-z0-9-]+\.(com|net|org|ng|io|co|me|ly|xyz|link|info|biz|ru|top|site|online|shop|app|gg|tk)\b)/i;
// A narrow first filter for unmistakable threats. Reports and moderators handle everything else.
const THREATS = /\b(kill (yourself|urself|ur self)|kys|(i|we)('ll| will| go|'m going to| am going to| gonna) (kill|rape|stab|shoot) (you|u)\b|hope (you|u) die)\b/i;

export function cleanText(v: unknown, multiline = false) {
  let s = typeof v === "string" ? v.normalize("NFC").replace(/\r\n?/g, "\n").replace(INVISIBLE, "") : "";
  s = multiline ? s.replace(/\n{3,}/g, "\n\n") : s.replace(/\s+/g, " ");
  return s.trim();
}

export function checkContent(text: string) {
  if (LINK.test(text)) throw new UserError("Links and web addresses aren't allowed in greetings. Please remove it and try again.");
  if (THREATS.test(text.replace(/[’‘]/g, "'"))) throw new UserError("This message reads like a threat, so it can't be sent. Please change it.");
}
