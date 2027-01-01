'use client';

import { useState } from 'react';
import { ArrowUpRight, Check } from 'lucide-react';
import { contact, hasEmail } from '@/content/content';
import SectionHeading from '@/components/ui/SectionHeading';

const SERVICES = ['Discord bot', 'AI agent', 'Web app', 'Automation', 'API / backend', 'Other'];

const field =
  'w-full border-b border-rule bg-transparent py-3 text-lg text-ink outline-none transition-colors placeholder:text-ink-dim/70 hover:border-ink-dim focus:border-ember';

/**
 * Contact.
 *
 * There is no backend, so the form writes the message, copies it, and then offers the
 * ways to send it as plain links. It does not open a mail app by itself: on a machine
 * with webmail only, a `mailto:` does nothing at all and the visitor would be left
 * looking at a button that seems broken.
 */
export default function Contact() {
  const [picked, setPicked] = useState<string[]>([]);
  const [brief, setBrief] = useState<{ subject: string; body: string } | null>(null);
  const [copied, setCopied] = useState(false);

  const toggle = (s: string) =>
    setPicked((cur) => (cur.includes(s) ? cur.filter((x) => x !== s) : [...cur, s]));

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const subject = picked.length ? `New enquiry: ${picked.join(', ')}` : 'New enquiry';
    const body = `Name: ${data.get('name')}\nReply to: ${data.get('from')}\n\n${data.get('message')}`;

    setBrief({ subject, body });
    try {
      await navigator.clipboard.writeText(`${subject}\n${body}`);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const query = brief
    ? { su: encodeURIComponent(brief.subject), body: encodeURIComponent(brief.body) }
    : null;
  const routes = query
    ? [
        ...(hasEmail
          ? [
              {
                label: 'Gmail',
                href: `https://mail.google.com/mail/?view=cm&to=${contact.email}&su=${query.su}&body=${query.body}`,
              },
              {
                label: 'Mail app',
                href: `mailto:${contact.email}?subject=${query.su}&body=${query.body}`,
              },
            ]
          : []),
        { label: 'Discord', href: contact.discordInvite },
      ]
    : [];

  return (
    <section id="contact" className="relative z-10 bg-ground">
      <div className="px-5 pb-16 pt-24 sm:px-8 sm:pb-24 sm:pt-36">
        <SectionHeading title="Say what you need" />

        <div className="mt-14 grid gap-14 sm:mt-20 lg:grid-cols-[1fr_1.35fr] lg:gap-24">
          <div>
            <p className="max-w-[40ch] text-base leading-relaxed text-ink-dim sm:text-lg">
              Tell me what you are building and which parts you want help with. You get a straight
              answer on scope and timing.
            </p>
            <p className="mt-8 text-base leading-relaxed sm:text-lg">
              {hasEmail && (
                <>
                  Or write straight to{' '}
                  <a href={`mailto:${contact.email}`} data-cursor="link" className="link-line">
                    {contact.email}
                  </a>
                  .{' '}
                </>
              )}
              On Discord I am{' '}
              <a
                href={contact.discordInvite}
                target="_blank"
                rel="noreferrer"
                data-cursor="link"
                className="link-line"
              >
                @{contact.discordId}
              </a>
              .
            </p>
          </div>

          <form onSubmit={submit} onChange={() => setBrief(null)}>
            <fieldset>
              <legend className="label mb-4 text-ink">What is it about?</legend>
              <div className="flex flex-wrap gap-2">
                {SERVICES.map((s) => {
                  const on = picked.includes(s);
                  return (
                    <button
                      key={s}
                      type="button"
                      aria-pressed={on}
                      onClick={() => {
                        toggle(s);
                        setBrief(null);
                      }}
                      data-cursor="link"
                      className={`label flex min-h-11 items-center gap-2 border px-4 transition-colors ${
                        on
                          ? 'border-ink bg-ink text-ground'
                          : 'border-rule text-ink hover:border-ink'
                      }`}
                    >
                      {on && <Check size={13} strokeWidth={3} aria-hidden />}
                      <span>{s}</span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <div className="mt-10 grid gap-8 sm:grid-cols-2">
              <div>
                <label htmlFor="name" className="label text-ink">
                  Your name
                </label>
                <input id="name" name="name" required autoComplete="name" className={field} />
              </div>
              <div>
                <label htmlFor="from" className="label text-ink">
                  Email or Discord tag
                </label>
                <input
                  id="from"
                  name="from"
                  required
                  autoComplete="email"
                  className={field}
                />
              </div>
            </div>

            <div className="mt-8">
              <label htmlFor="message" className="label text-ink">
                What are you building?
              </label>
              <textarea
                id="message"
                name="message"
                required
                rows={4}
                className={`${field} resize-y leading-relaxed`}
              />
            </div>

            <div className="mt-8" aria-live="polite">
              {brief ? (
                <div className="border border-ember p-5">
                  <p className="text-base">
                    {copied
                      ? 'Your message is ready and copied. Send it from:'
                      : 'Your message is ready. Send it from:'}
                  </p>
                  {!copied && (
                    <textarea
                      readOnly
                      value={`${brief.subject}\n${brief.body}`}
                      rows={6}
                      aria-label="Your message"
                      onFocus={(e) => e.currentTarget.select()}
                      className="mt-4 w-full border border-rule bg-ground-2 p-3 font-mono text-sm"
                    />
                  )}
                  <div className="mt-5 flex flex-wrap gap-2">
                    {routes.map((r) => (
                      <a
                        key={r.label}
                        href={r.href}
                        target={r.href.startsWith('http') ? '_blank' : undefined}
                        rel="noreferrer"
                        data-cursor="link"
                        className="button inline-flex items-center gap-2"
                      >
                        {r.label}
                        <ArrowUpRight size={15} aria-hidden />
                      </a>
                    ))}
                  </div>
                  <p className="mt-4 text-sm text-ink-dim">
                    {hasEmail
                      ? 'Gmail and the mail app open filled in. On Discord, paste it.'
                      : 'Paste it in the server, or send it to @' + contact.discordId + '.'}
                  </p>
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                  <button type="submit" data-cursor="link" className="button">
                    Write the message
                  </button>
                  <p className="max-w-[38ch] text-sm text-ink-dim">
                    You choose how to send it next. Nothing is stored here.
                  </p>
                </div>
              )}
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
