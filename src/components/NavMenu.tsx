"use client";

import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";

/** Collapsible navigation for narrow screens, toggled by a burger button. */
export function NavMenu({
  children,
  signedIn,
}: {
  children: ReactNode;
  signedIn: boolean;
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const minimal = pathname === "/dashboard" || pathname.startsWith("/dashboard/");
  // The landing page already explains itself, so its header keeps only account
  // controls (and no burger when there are none).
  const quiet = pathname === "/" || minimal;
  const empty = quiet && !signedIn && !minimal;

  if (empty) {
    return null;
  }

  return (
    <>
      {minimal ? null : (
        <button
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
