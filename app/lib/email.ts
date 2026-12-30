export const CONTACT_EMAIL = 'hello@lmnoyoga.com';

// Some mail clients and Windows itself cut off longer mailto: links.
const MAX_MAILTO_LENGTH = 1900;

export interface EmailDraft {
  body: string;
  href: string;
  tooLong: boolean;
}

export function createDraft(subject: string, fields: Iterable<[string, string]>): EmailDraft {
  const details: string[] = [];
  let message = '';
  for (const [name, value] of fields) {
    if (name === 'Message') message = value;
    else details.push(`${name}: ${value.trim()}`);
  }
  const body = [details.join('\n'), message.trim()].filter(Boolean).join('\n\n');
  const crlf = body.replace(/\r?\n/g, '\r\n');
  const href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(crlf)}`;
  return { body, href, tooLong: href.length > MAX_MAILTO_LENGTH };
}
