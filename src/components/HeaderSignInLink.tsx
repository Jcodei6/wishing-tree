"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/** Hide the header's sign-in shortcut on the sign-in page itself. */
export function HeaderSignInLink() {
  const pathname = usePathname();

  if (pathname === "/login") {
    return null;
  }

  return (
    <Link className="btn btn-small btn-primary" href="/login">
      Sign in
    </Link>
  );
}
