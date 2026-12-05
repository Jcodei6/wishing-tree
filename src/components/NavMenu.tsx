"use client";

import { useState, type ReactNode } from "react";

/** Collapsible navigation for narrow screens, toggled by a burger button. */
export function NavMenu({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);

  return (
    <>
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

      <nav
        id="site-nav"
        className={`site-nav${open ? " site-nav--open" : ""}`}
        aria-label="Main"
        onClick={() => setOpen(false)}
      >
        {children}
      </nav>
    </>
  );
}
