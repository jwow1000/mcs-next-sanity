"use client";

import { Image, type ImageProps } from "next-sanity/image";
import { useLayoutEffect, useRef } from "react";

export type Picture = Pick<ImageProps, "src" | "alt" | "width" | "height">;
export type Content = { image: Picture } | { pdf: string };

/** Fills the whole screen with images and PDFs, one under the other. */
export default function Viewer({
  label,
  content,
  onClose,
}: {
  label: string;
  content: Content[];
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  // Next hides pages instead of removing them, which would leave it open.
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-label={label}
      onClose={(event) => {
        // The event comes late, so the dialog may have been opened again.
        if (!event.currentTarget.open) onClose();
      }}
      className="visible m-0 size-full max-h-none max-w-none overflow-y-auto overscroll-contain bg-black transition-opacity duration-500 starting:open:opacity-0"
    >
      {/* Images are as wide as the screen, as their text is small. */}
      <div className="flex min-h-full flex-col justify-center gap-4">
        {content.map((item, i) =>
          "pdf" in item ? (
            <PdfFrame key={item.pdf} url={item.pdf} />
          ) : (
            <Image
              key={i}
              {...item.image}
              alt={item.image.alt}
              sizes="100vw"
              className="h-auto w-full"
            />
          ),
        )}
      </div>
      <button
        type="button"
        aria-label="Close"
        onClick={() => dialogRef.current?.close()}
        className="fixed top-3 right-4 flex size-10 cursor-pointer items-center justify-center rounded-full bg-black/70 text-2xl leading-none text-white hover:bg-black"
      >
        ×
      </button>
    </dialog>
  );
}

/** Most phones can't show a PDF inside a page, so they get a link. */
function PdfFrame({ url }: { url: string }) {
  return navigator.pdfViewerEnabled ? (
    // The space at the top is for the close button.
    <div className="h-dvh pt-16">
      <iframe src={url} title="PDF" className="size-full bg-white" />
    </div>
  ) : (
    <p className="py-16 text-center text-white">
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="underline"
      >
        Open the PDF
      </a>
    </p>
  );
}
