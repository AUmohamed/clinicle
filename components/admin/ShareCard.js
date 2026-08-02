'use client';

import { useEffect, useState } from 'react';

const BUTTON =
  'rounded-[var(--radius-chip)] border border-line bg-surface px-3 py-2 text-[11.5px] text-muted transition-colors duration-150 hover:border-brand hover:text-brand';

function download(href, filename) {
  const link = document.createElement('a');
  link.href = href;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
}

export default function ShareCard({ url, slug, qrSvg, labels }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      // Clipboard is blocked outside a secure context; selecting the text
      // manually still works, so fail quietly rather than alarming anyone.
    }
  }

  function downloadSvg() {
    download(
      `data:image/svg+xml;charset=utf-8,${encodeURIComponent(qrSvg)}`,
      `${slug}-booking-qr.svg`
    );
  }

  // Rasterised in the browser so no image processing runs on the server.
  // 1024px keeps it crisp when a clinic drops it into a poster or a story.
  function downloadPng() {
    const size = 1024;
    const blobUrl = URL.createObjectURL(
      new Blob([qrSvg], { type: 'image/svg+xml' })
    );
    const image = new Image();

    image.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const context = canvas.getContext('2d');
      context.fillStyle = '#ffffff';
      context.fillRect(0, 0, size, size);
      context.drawImage(image, 0, 0, size, size);
      URL.revokeObjectURL(blobUrl);

      canvas.toBlob((blob) => {
        const pngUrl = URL.createObjectURL(blob);
        download(pngUrl, `${slug}-booking-qr.png`);
        URL.revokeObjectURL(pngUrl);
      }, 'image/png');
    };

    image.src = blobUrl;
  }

  return (
    <section className="card p-5">
      <h2 className="text-[15px] font-semibold">{labels.shareTitle}</h2>
      <p className="mt-1 text-[11.5px] text-faint">{labels.shareHint}</p>

      <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-start">
        <div className="min-w-0 flex-1">
          <p
            data-numeric
            className="truncate rounded-[var(--radius-control)] border border-line bg-sunk px-3 py-2.5 text-[13px] text-ink"
            title={url}
          >
            {url}
          </p>

          <div className="mt-2.5 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={copy}
              className={`${BUTTON} ${copied ? 'border-brand text-brand' : ''}`}
            >
              {copied ? labels.copied : labels.copy}
            </button>
            <a
              href={url}
              target="_blank"
              rel="noreferrer"
              className={BUTTON}
            >
              {labels.openLink}
            </a>
            <button type="button" onClick={downloadPng} className={BUTTON}>
              {labels.downloadPng}
            </button>
            <button type="button" onClick={downloadSvg} className={BUTTON}>
              {labels.downloadSvg}
            </button>
          </div>

          <p className="mt-2.5 text-[11px] text-faint">{labels.pngHint}</p>
        </div>

        <div
          aria-label={url}
          role="img"
          className="mx-auto size-[136px] shrink-0 rounded-[15px] border border-line bg-surface p-2 [&>svg]:size-full"
          // Generated server-side by the qrcode package from the URL above.
          dangerouslySetInnerHTML={{ __html: qrSvg }}
        />
      </div>
    </section>
  );
}
