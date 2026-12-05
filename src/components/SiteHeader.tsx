import Link from "next/link";
import { SignOutButton } from "@clerk/nextjs";
import { signOutAction } from "@/lib/auth-actions";
import { firstName } from "@/lib/format";
import { clerkEnabled, getSessionUser } from "@/lib/session";
import { HeaderSignInLink } from "./HeaderSignInLink";
import { TreeGlyph } from "./Icons";
import { LightString } from "./LightString";
import { NavMenu } from "./NavMenu";

export async function SiteHeader() {
  const user = await getSessionUser();

  return (
    <header className="site-header">
      <LightString />
      <div className="site-header__inner">
        <Link href="/" className="brand">
          <TreeGlyph className="brand__mark" />
          <span className="brand__name">Wishing Tree</span>
        </Link>

        <NavMenu signedIn={Boolean(user)}>
          <Link className="nav-link nav-link--optional" href="/#how">
            How it works
          </Link>

          {user ? (
            <>
              <Link className="nav-link nav-link--grove" href="/dashboard">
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
            <HeaderSignInLink />
          )}
        </NavMenu>
      </div>
    </header>
  );
}
