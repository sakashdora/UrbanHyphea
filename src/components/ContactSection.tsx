import { useEffect, useState, type FormEvent } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { Reveal } from './MotionPrimitives';
import {
  buildInquiryConfirmation,
  getInterestLabel,
  validateInquiry,
  type InquiryFormInput,
  type InquiryInterest,
  type InquiryValidationErrors,
} from '../utils/inquiry';

const interests: InquiryInterest[] = ['general', 'bio-leather', 'bio-thermocol', 'research-collaboration', 'investment'];

interface ContactSectionProps {
  selectedInterest?: InquiryInterest;
}

export function ContactSection({ selectedInterest = 'general' }: ContactSectionProps) {
  const [form, setForm] = useState<InquiryFormInput>({
    name: '', organization: '', email: '', interest: selectedInterest, message: '',
  });
  const [errors, setErrors] = useState<InquiryValidationErrors>({});
  const [draft, setDraft] = useState<ReturnType<typeof buildInquiryConfirmation> | null>(null);

  useEffect(() => {
    setForm((previous) => ({ ...previous, interest: selectedInterest }));
    setDraft(null);
  }, [selectedInterest]);

  function updateField<Key extends keyof InquiryFormInput>(field: Key, value: InquiryFormInput[Key]) {
    setForm((previous) => ({ ...previous, [field]: value }));
  }

  function prepareInquiry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validation = validateInquiry(form);
    setErrors(validation.errors);
    if (validation.isValid) setDraft(buildInquiryConfirmation(form));
  }

  return (
    <section id="contact" className="material-contact" aria-labelledby="contact-title">
      <div className="material-shell material-contact-grid">
        <Reveal className="material-contact-details">
          <h1 id="contact-title">Tell us what you’re making</h1>
          <p>
            Get in touch to evaluate a material, discuss a packaging pilot, or ask about research and investment.
            If you have a product brief, include your application, target dimensions, and test requirements.
          </p>
          <dl>
            <div>
              <dt>Email</dt>
              <dd><a href="mailto:urbanhyphae@gmail.com">urbanhyphae@gmail.com</a></dd>
            </div>
            <div>
              <dt>Phone or WhatsApp</dt>
              <dd className="material-contact-links">
                <a href="tel:+919439941804">+91 94399 41804</a>
                <a href="https://wa.me/919439941804" target="_blank" rel="noopener noreferrer">WhatsApp <ArrowUpRight aria-hidden="true" /></a>
              </dd>
            </div>
            <div>
              <dt>Registered office</dt>
              <dd>Plot No. 804/2366, Kesura, Budheswari Colony / Koradakanta, Bhubaneswar, Odisha 751006, India</dd>
            </div>
          </dl>
        </Reveal>

        <Reveal id="contact-form" className="material-inquiry" delay={0.08}>
          {draft ? (
            <>
              <div role="status">
                <p className="material-label">{draft.topicLabel}</p>
                <h2>Your email draft is ready</h2>
                <p>{draft.summary}</p>
              </div>
              <div className="material-actions">
                <a className="btn btn-primary" href={draft.mailto}>Open email draft <ArrowUpRight aria-hidden="true" /></a>
                <button type="button" className="btn btn-outline" onClick={() => setDraft(null)}>Edit inquiry</button>
              </div>
            </>
          ) : (
            <form onSubmit={prepareInquiry} noValidate>
              <h2>Prepare an inquiry</h2>
              <p>Fill in the details below. You’ll review and send the message from your own email app.</p>

              <label htmlFor="inquiry-interest">What would you like to discuss?</label>
              <select id="inquiry-interest" value={form.interest} onChange={(event) => updateField('interest', event.target.value as InquiryInterest)}>
                {interests.map((interest) => <option key={interest} value={interest}>{getInterestLabel(interest)}</option>)}
              </select>

              <div className="material-inquiry-fields">
                <div>
                  <label htmlFor="inquiry-name">Full name</label>
                  <input
                    id="inquiry-name"
                    value={form.name}
                    autoComplete="name"
                    required
                    onChange={(event) => updateField('name', event.target.value)}
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? 'inquiry-name-error' : undefined}
                  />
                  {errors.name && <p className="material-form-error" id="inquiry-name-error" role="alert">{errors.name}</p>}
                </div>
                <div>
                  <label htmlFor="inquiry-email">Email address</label>
                  <input
                    id="inquiry-email"
                    type="email"
                    value={form.email}
                    autoComplete="email"
                    required
                    onChange={(event) => updateField('email', event.target.value)}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'inquiry-email-error' : undefined}
                  />
                  {errors.email && <p className="material-form-error" id="inquiry-email-error" role="alert">{errors.email}</p>}
                </div>
              </div>

              <label htmlFor="inquiry-org">Organisation <span>(optional)</span></label>
              <input id="inquiry-org" value={form.organization} autoComplete="organization" onChange={(event) => updateField('organization', event.target.value)} />

              <label htmlFor="inquiry-message">Project details</label>
              <textarea
                id="inquiry-message"
                rows={5}
                value={form.message}
                placeholder="What are you making? What would you like to test or discuss?"
                required
                onChange={(event) => updateField('message', event.target.value)}
                aria-invalid={Boolean(errors.message)}
                aria-describedby={errors.message ? 'inquiry-message-error' : undefined}
              />
              {errors.message && <p className="material-form-error" id="inquiry-message-error" role="alert">{errors.message}</p>}

              <button type="submit" className="btn btn-primary">Prepare email draft</button>
            </form>
          )}
        </Reveal>
      </div>
    </section>
  );
}
