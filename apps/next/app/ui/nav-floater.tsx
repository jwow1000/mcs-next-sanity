"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

const links = [
  { href: "/", label: "Home" },
  { href: "/stories", label: "Stories" },
];

export default function NavFloater() {
  const [open, setOpen] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;

    function onPointerDown(event: PointerEvent) {
      if (!navRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setOpen(false);
      buttonRef.current?.focus();
    }

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <nav ref={navRef} aria-label="Main" className="fixed top-6 right-6 z-50">
      <button
        ref={buttonRef}
        type="button"
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        aria-controls="nav-floater-menu"
        onClick={() => setOpen(!open)}
        className="flex size-12 cursor-pointer items-center justify-center"
      >
        <span
          className={`size-6 bg-brand shadow-md transition-transform duration-700 ${
            open ? "rotate-[90deg]" : "rotate-45"
          }`}
        />
      </button>

      <ul
        id="nav-floater-menu"
        className={`absolute top-full right-0 mt-2 min-w-40 origin-top-left bg-brand py-2 text-amber-50 shadow-lg transition-all duration-300 motion-reduce:transition-none ${
          open ? "visible scale-100 opacity-100" : "invisible scale-90 opacity-0"
        }`}
      >
        {links.map(({ href, label }) => (
          <li key={href}>
            <Link
              href={href}
              onClick={() => setOpen(false)}
              className="block px-5 py-2 hover:bg-black/20 focus-visible:bg-black/20"
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
