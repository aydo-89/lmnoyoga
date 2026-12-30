'use client';

import { useState, ReactNode } from 'react';
import { CONTACT_EMAIL, createDraft, EmailDraft } from '../lib/email';

interface EmailFormProps {
  subject: string;
  className?: string;
  children: ReactNode;
}

type Field = HTMLInputElement | HTMLTextAreaElement;

const actionClass =
  'inline-flex items-center min-h-11 px-3 text-[#f4f4f4]/70 hover:text-[#f4f4f4] underline underline-offset-4 text-lg transition-colors duration-300';

/**
 * There is no server to receive forms, so submitting opens a prefilled email
 * for the visitor to send. The fields stay filled in, and the status says
 * plainly that nothing has been sent yet.
 */
export default function EmailForm({ subject, className, children }: EmailFormProps) {
  const [draft, setDraft] = useState<EmailDraft | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle');

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;

    // `required` accepts spaces on their own.
    const blank = form.querySelectorAll<Field>('input[required], textarea[required]');
    for (const field of blank) {
      if (!field.value.trim()) {
        field.setCustomValidity('Please fill out this field.');
        field.reportValidity();
        return;
      }
    }

    const fields = [...new FormData(form)].map(([k, v]): [string, string] => [k, String(v)]);
    const next = createDraft(subject, fields);
    setDraft(next);
    setCopyState('idle');
    setAttempt((n) => n + 1);
    if (!next.tooLong) window.location.href = next.href;
  };

  const handleInput = (e: React.FormEvent<HTMLFormElement>) => {
    (e.target as Field).setCustomValidity('');
    // The prepared email no longer matches what is on screen.
    setDraft(null);
  };

  const copy = async () => {
    if (!draft) return;
    try {
      await navigator.clipboard.writeText(draft.body);
      setCopyState('copied');
    } catch {
      setCopyState('failed');
    }
    setAttempt((n) => n + 1);
  };

  let status = '';
  if (draft) {
    if (copyState === 'copied') {
      status = `Message copied. Paste it into an email to ${CONTACT_EMAIL}.`;
    } else if (copyState === 'failed') {
      status = `Copying did not work. Please select your message and email it to ${CONTACT_EMAIL}.`;
    } else if (draft.tooLong) {
      status = `Not sent yet. This message is too long to open in your email app automatically. Copy it and email it to ${CONTACT_EMAIL}.`;
    } else {
      status = `Not sent yet. Your email app should open with the message ready, and pressing send there completes it. If nothing opened, copy the message and email it to ${CONTACT_EMAIL}.`;
    }
  }

  return (
    <>
      {/* The action covers a submit that happens before, or without, scripts. */}
      <form
        action={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}`}
        method="post"
        encType="text/plain"
        onSubmit={handleSubmit}
        onInput={handleInput}
        className={className}
      >
        {children}
      </form>
      <p role="status" className={`break-words text-lg leading-relaxed text-[#9DBBAE] ${draft ? 'mt-8' : ''}`}>
        {/* A new element each time, so repeating an action is announced again. */}
        {status && <span key={attempt}>{status}</span>}
      </p>
      {draft && (
        <div className="mt-2 -mx-3">
          {!draft.tooLong && (
            <a href={draft.href} className={actionClass}>
              Open email again
            </a>
          )}
          <button type="button" onClick={copy} className={actionClass}>
            Copy message
          </button>
        </div>
      )}
    </>
  );
}
