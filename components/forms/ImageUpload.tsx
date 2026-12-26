'use client';

import { useEffect, useRef, type ChangeEvent } from 'react';

interface ImageUploadProps {
  label: string;
  name: string;
  required?: boolean;
  error?: string;
  onChange: (file: File | undefined) => void;
  value: File | undefined;
}

export default function ImageUpload({
  label,
  name,
  required,
  error,
  onChange,
  value,
}: ImageUploadProps) {
  const previewRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const image = previewRef.current;
    if (!value || !image) return;

    const url = URL.createObjectURL(value);
    image.src = url;
    return () => URL.revokeObjectURL(url);
  }, [value]);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    onChange(file);
  };

  return (
    <div>
      <label htmlFor={name} className="block text-caption font-medium text-ink">
        {label}
        {required ? (
          <abbr
            title="required"
            aria-label="required"
            className="ml-1 text-lime no-underline"
          >
            *
          </abbr>
        ) : null}
      </label>

      <p className="mt-1.5 text-micro text-muted">JPEG, PNG or WebP, up to 5MB.</p>

      <div className="mt-2.5 flex items-center gap-5">
        {/* Square preview matching the directory grid, so people see the crop
            they will actually get rather than a circle that lies about it. */}
        <div className="h-20 w-20 shrink-0 overflow-hidden rounded-input border border-line bg-raised">
          {value ? (
            <img ref={previewRef} alt="" className="h-full w-full object-cover" />
          ) : (
            <div
              aria-hidden
              className="grid h-full w-full place-items-center text-micro text-muted"
            >
              No photo
            </div>
          )}
        </div>

        <input
          type="file"
          id={name}
          name={name}
          accept="image/jpeg,image/png,image/webp"
          onChange={handleChange}
          className="block w-full text-caption text-secondary file:mr-4 file:cursor-pointer file:rounded-pill file:border-0 file:bg-raised file:px-5 file:py-2.5 file:font-sans file:text-ui file:font-medium file:text-ink hover:file:bg-line file:touch-manipulation focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime"
          aria-describedby={error ? `${name}-error` : undefined}
        />
      </div>

      {error ? (
        <p id={`${name}-error`} role="alert" className="mt-2 text-micro text-[#ff6b6b]">
          {error}
        </p>
      ) : null}
    </div>
  );
}
