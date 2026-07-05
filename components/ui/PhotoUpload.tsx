'use client';

import { useState } from 'react';
import Image from 'next/image';
import { createClient } from '@/lib/supabase/client';

// Uploads a single image to the public `child-media` Storage bucket and hands
// the resulting URL back through a hidden input named by the caller. Optional
// throughout the app, so it degrades gracefully if a family skips photos.
export function PhotoUpload({
  name,
  initialUrl = null,
  label = 'Add a photo',
}: {
  name: string;
  initialUrl?: string | null;
  label?: string;
}) {
  const [url, setUrl] = useState<string | null>(initialUrl);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      const supabase = createClient();
      const ext = file.name.split('.').pop() || 'jpg';
      const path = `${crypto.randomUUID()}.${ext}`;
      const { error: upErr } = await supabase.storage
        .from('child-media')
        .upload(path, file, { cacheControl: '3600', upsert: false });
      if (upErr) throw upErr;
      const { data } = supabase.storage.from('child-media').getPublicUrl(path);
      setUrl(data.publicUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed. You can also paste a photo link below.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <input type="hidden" name={name} value={url ?? ''} />
      <div className="flex items-center gap-3">
        {url ? (
          <Image
            src={url}
            alt="Preview"
            width={64}
            height={64}
            className="h-16 w-16 rounded-xl object-cover"
            unoptimized
          />
        ) : (
          <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-background text-2xl">
            📷
          </div>
        )}
        <label className="btn-ghost cursor-pointer">
          <input type="file" accept="image/*" className="hidden" onChange={onFile} disabled={busy} />
          {busy ? 'Uploading…' : url ? 'Change photo' : label}
        </label>
        {url && (
          <button type="button" onClick={() => setUrl(null)} className="text-sm text-ink-faint hover:text-concern">
            Remove
          </button>
        )}
      </div>
      {error && <p className="mt-2 text-xs text-concern">{error}</p>}
    </div>
  );
}
