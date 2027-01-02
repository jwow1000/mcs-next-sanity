"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";

/** Opens the PDF of an article over the page. `children` is what gets clicked. */
export default function ScanLightbox({
  pdf,
  scan,
  title,
  className,
  children,
}: {
  pdf: string;
  /** Shown instead where the browser can't display PDFs inside a page. */
  scan: string;
  title: string;
  className?: string;
  children: ReactNode;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [view, setView] = useState<"pdf" | "scan" | null>(null);

  // Next keeps pages alive after leaving them, so don't come back to an open scan.
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    return () => dialog?.close();
  }, []);

  return (
    <>
      <a
        href={pdf}
        aria-haspopup="dialog"
        className={className}
        onClick={(event) => {
          // Leave "open in a new tab" shortcuts alone.
          if (event.metaKey || event.ctrlKey || event.shiftKey) return;
          event.preventDefault();
          setView(navigator.pdfViewerEnabled ? "pdf" : "scan");
          dialogRef.current?.showModal();
        }}
      >
        {children}
      </a>
      <dialog
        ref={dialogRef}
        aria-label={`Full scan: ${title}`}
        onClose={() => setView(null)}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
        className="m-0 size-full max-h-none max-w-none bg-black/80 px-[5vw] pt-16 pb-[5vh] backdrop:bg-transparent"
      >
        <button
          type="button"
          aria-label="Close the scan"
          onClick={() => dialogRef.current?.close()}
          className="fixed top-2 right-4 flex size-12 cursor-pointer items-center justify-center text-4xl leading-none text-white hover:opacity-70"
        >
          ×
        </button>
        {view === "pdf" && (
          <iframe src={pdf} title={title} className="size-full bg-white" />
        )}
        {view === "scan" && (
          <div className="size-full overflow-auto bg-white">
            {/* eslint-disable-next-line @next/next/no-img-element -- the original file, at full size */}
            <img src={scan} alt={title} className="w-full" />
          </div>
        )}
      </dialog>
    </>
  );
}
