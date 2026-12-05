import Link from "next/link";
import { SignOutButton } from "@clerk/nextjs";
import { signOutAction } from "@/lib/auth-actions";
import { firstName } from "@/lib/format";
import { clerkEnabled, getSessionUser } from "@/lib/session";
import { TreeGlyph } from "./Icons";

export async function SiteHeader() {
  const user = await getSessionUser();

  return (
    <header className="site-header">
      <div className="site-header__inner">
        <Link href="/" className="brand">
          <TreeGlyph className="brand__mark" />
          <span className="brand__name">Wishing Tree</span>
        </Link>

        <nav className="site-nav" aria-label="Main">
          <Link className="nav-link nav-link--optional" href="/#how">
            How it works
          </Link>

          {user ? (
            <>
              <Link className="nav-link" href="/dashboard">
                Your grove
              </Link>
              <span className="nav-user">Hi, {firstName(user.name)}</span>
              {clerkEnabled ? (
                <SignOutButton redirectUrl="/">
                  <button className="nav-link nav-button" type="button">
                    Sign out
                  </button>
                </SignOutButton>
              ) : (
                <form action={signOutAction} className="inline-form">
                  <button className="nav-link nav-button" type="submit">
                    Sign out
                  </button>
                </form>
              )}
            </>
          ) : (
            <Link className="btn btn-small btn-primary" href="/login">
              Sign in
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
