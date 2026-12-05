"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";

/** Collapsible navigation for narrow screens, toggled by a burger button. */
export function NavMenu({
  children,
  signedIn,
}: {
  children: ReactNode;
  signedIn: boolean;
}) {
  const [open, setOpen] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const burgerRef = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();
  const minimal = pathname === "/dashboard" || pathname.startsWith("/dashboard/");
  // Pages that already carry their own links keep the header to account
  // controls only (and no burger when there are none).
  const quiet = pathname === "/" || pathname === "/login" || minimal;
  const empty = quiet && !signedIn && !minimal;

  useEffect(() => {
    if (!open) {
      return;
    }

    const closeOnOutside = (event: PointerEvent) => {
      const target = event.target as Node;
      if (
        navRef.current?.contains(target) ||
        burgerRef.current?.contains(target)
      ) {
        return;
      }
      setOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        burgerRef.current?.focus();
      }
    };

    document.addEventListener("pointerdown", closeOnOutside);
    document.addEventListener("keydown", closeOnEscape);

    return () => {
      document.removeEventListener("pointerdown", closeOnOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  if (empty) {
    return null;
  }

  return (
    <>
      {minimal ? null : (
        <button
          ref={burgerRef}
          type="button"
          className="nav-burger"
          aria-expanded={open}
          aria-controls="site-nav"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((value) => !value)}
        >
          <span className="nav-burger__bar" aria-hidden="true" />
          <span className="nav-burger__bar" aria-hidden="true" />
          <span className="nav-burger__bar" aria-hidden="true" />
        </button>
      )}

      <nav
        ref={navRef}
        id="site-nav"
        className={`site-nav${open ? " site-nav--open" : ""}${
          minimal ? " site-nav--minimal" : ""
        }${quiet ? " site-nav--quiet" : ""}`}
        aria-label="Main"
        onClick={() => setOpen(false)}
      >
        {children}
      </nav>
    </>
  );
}
