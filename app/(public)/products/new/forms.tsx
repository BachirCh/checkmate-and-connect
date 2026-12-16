'use client';

import { useRef, useState, type FormEvent } from 'react';
import { Button, ButtonLink } from '@/components/ui/Button';
import {
  MAX_PRODUCT_PHOTO_BYTES, MAX_PRODUCT_PHOTOS, PRODUCT_ALT_LIMIT, PRODUCT_DESCRIPTION_LIMIT,
  PRODUCT_PHOTO_TYPES, PRODUCT_TITLE_LIMIT, PRODUCT_WEBSITE_LIMIT,
} from '@/lib/products/limits';
import { submitListing, sendProductCode, uploadListingPhoto, verifyProductCode } from './actions';

const inputClass = 'mt-2 block w-full rounded-card border border-line bg-raised px-4 py-3 text-ink focus-visible:outline-2 focus-visible:outline-lime';

export function ProductSignIn() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const code = String(new FormData(event.currentTarget).get('code') ?? '');
    setBusy(true);
    setError('');
    try {
      const result = sent ? await verifyProductCode(email, code) : await sendProductCode(email);
      if (result?.error) setError(result.error);
      else setSent(true);
    } catch {
      setError('Sign-in is temporarily unavailable. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form method="post" onSubmit={submit} className="space-y-5">
      <h2 className="font-display text-2xl font-bold">Member sign-in</h2>
      <p className="text-secondary">
        Use the email an organizer linked to your member profile. If you haven’t linked an email yet, ask an organizer.
      </p>
      {!sent ? (
        <label className="block">
          Email address
          <input className={inputClass} type="email" autoComplete="email" required maxLength={254}
            value={email} onChange={(event) => setEmail(event.target.value)} disabled={busy} />
        </label>
      ) : (
        <>
          <p role="status" className="text-secondary">If this email is registered, you’ll receive a sign-in code.</p>
          <label className="block">
            Eight-digit code
            <input className={inputClass} name="code" inputMode="numeric" autoComplete="one-time-code"
              pattern="[0-9]{8}" maxLength={8} required disabled={busy} />
          </label>
        </>
      )}
      {error && <p role="alert">{error}</p>}
      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={busy}>{busy ? 'Please wait…' : sent ? 'Verify code' : 'Send code'}</Button>
        {sent && (
          <Button variant="secondary" disabled={busy} onClick={() => { setError(''); setSent(false); }}>
            Use a different email or resend
          </Button>
        )}
      </div>
    </form>
  );
}

export function ProductForm({ submission }: { submission: string }) {
  const [files, setFiles] = useState<File[]>([]);
  const receipts = useRef(new Map<File, string>());
  const inFlight = useRef(false);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current) return;
    setError('');
    if (!files.length || files.length > MAX_PRODUCT_PHOTOS) {
      setError('Choose between one and four photos.');
      return;
    }
    const invalid = files.find((file) => !file.size || file.size > MAX_PRODUCT_PHOTO_BYTES || !PRODUCT_PHOTO_TYPES.includes(file.type));
    if (invalid) {
      setError(`${invalid.name}: use a JPEG, PNG, or WebP image up to 4 MB.`);
      return;
    }
    const form = new FormData(event.currentTarget);
    const title = String(form.get('title') ?? '');
    const sellerName = String(form.get('sellerName') ?? '');
    const description = String(form.get('description') ?? '');
    const website = String(form.get('website') ?? '');
    const alts = files.map((_, i) => String(form.get(`alt-${i}`) ?? '').trim());
    if (!title.trim() || !sellerName.trim() || !description.trim() || !/^https?:\/\//i.test(website.trim())) {
      setError('Enter your name, a title, a description, and an HTTP or HTTPS link.');
      return;
    }

    inFlight.current = true;
    setBusy(true);
    try {
      const photos = [];
      for (const [index, file] of files.entries()) {
        let receipt = receipts.current.get(file);
        if (!receipt) {
          setProgress(`Uploading photo ${index + 1} of ${files.length}…`);
          const upload = new FormData();
          upload.set('file', file);
          upload.set('submission', submission);
          try {
            const result = await uploadListingPhoto(upload);
            receipt = result.receipt;
            if (!receipt) {
              setError(`${file.name}: ${result.error}`);
              return;
            }
            receipts.current.set(file, receipt);
          } catch {
            setError(`${file.name}: the upload failed. Please try again.`);
            return;
          }
        }
        photos.push({ receipt, alt: alts[index] });
      }

      setProgress('Submitting…');
      const result = await submitListing({ submission, title, sellerName, description, website, photos });
      if (result.submitted) setSubmitted(true);
      else setError(result.error ?? 'The product could not be submitted.');
    } catch {
      setError('The product could not be submitted. Please try again.');
    } finally {
      setProgress('');
      setBusy(false);
      inFlight.current = false;
    }
  }

  if (submitted) return (
    <div className="space-y-4">
      <h2 role="status" className="font-display text-2xl font-bold">Thanks, your product is submitted.</h2>
      <p>An organizer will review it, and it will appear in the catalogue once approved.</p>
      <ButtonLink href="/products">View catalogue</ButtonLink>
    </div>
  );

  return (
    <form method="post" onSubmit={submit} className="space-y-5">
      <fieldset disabled={busy} className="space-y-5">
        <label className="block">
          Your name or brand
          <input className={inputClass} name="sellerName" required maxLength={PRODUCT_TITLE_LIMIT} />
        </label>
        <label className="block">
          Product title
          <input className={inputClass} name="title" required maxLength={PRODUCT_TITLE_LIMIT} />
        </label>
        <label className="block">
          Description
          <textarea className={inputClass} name="description" rows={5} required maxLength={PRODUCT_DESCRIPTION_LIMIT} />
        </label>
        <label className="block">
          Website or social link
          <input className={inputClass} name="website" type="url" placeholder="https://…" required maxLength={PRODUCT_WEBSITE_LIMIT} />
        </label>
        <label className="block">
          Photos
          <span className="mt-1 block text-sm text-secondary">
            Choose 1–4 JPEG, PNG, or WebP images, up to 4 MB each. The first is the cover.
          </span>
          <input className={inputClass} type="file" accept={PRODUCT_PHOTO_TYPES.join(',')} multiple required
            onChange={(event) => {
              setFiles(Array.from(event.target.files ?? []));
              receipts.current.clear();
              setError('');
            }}
          />
        </label>
        {files.length > MAX_PRODUCT_PHOTOS && <p role="alert">Choose no more than four photos.</p>}
        {files.length <= MAX_PRODUCT_PHOTOS && files.map((file, index) => (
          <label className="block" key={`${index}:${file.name}:${file.lastModified}:${file.size}`}>
            Photo {index + 1}{index === 0 ? ' (cover)' : ''} — {file.name}
            <input className={inputClass} name={`alt-${index}`} maxLength={PRODUCT_ALT_LIMIT}
              placeholder="Briefly describe the photo (optional)" />
          </label>
        ))}
        <Button type="submit" disabled={files.length > MAX_PRODUCT_PHOTOS}>Submit for review</Button>
      </fieldset>
      {progress && <p role="status">{progress}</p>}
      {error && <p role="alert">{error}</p>}
    </form>
  );
}
