import { redirect } from "next/navigation";
import { auth, googleAuthEnabled } from "@/auth";
import { GoogleIcon, TreeGlyph } from "@/components/Icons";
import { signInAsGuest, signInWithGoogle } from "@/lib/auth-actions";

export const metadata = { title: "Sign in" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const session = await auth();
  if (session?.user) {
    redirect("/dashboard");
  }

  const { error } = await searchParams;

  return (
    <main className="auth page">
      <div className="auth-card">
        <TreeGlyph className="auth-card__mark" />
        <p className="eyebrow">Welcome in</p>
        <h1>Let’s plant something.</h1>
        <p>Sign in to create your tree and gather wishes.</p>

        {error === "name" ? (
          <p className="auth-error" role="alert">
            Please tell us what to call you.
          </p>
        ) : null}

        {googleAuthEnabled ? (
          <>
            <form action={signInWithGoogle} className="auth-google">
              <button className="btn btn-google" type="submit">
                <GoogleIcon className="btn__icon" />
                Continue with Google
              </button>
            </form>
            <div className="auth-divider">
              <span>or</span>
            </div>
          </>
        ) : null}

        <form action={signInAsGuest} className="auth-form">
          <div className="field">
            <label htmlFor="guest-name">What should we call you?</label>
            <input
              id="guest-name"
              name="name"
              required
              maxLength={40}
              autoComplete="name"
            />
          </div>
          <button className="btn btn-ghost" type="submit">
            {googleAuthEnabled ? "Continue as a guest" : "Continue"}
          </button>
        </form>

        {!googleAuthEnabled && process.env.NODE_ENV === "development" ? (
          <p className="auth-hint">
            Google sign-in appears here automatically once
            AUTH_GOOGLE_ID and AUTH_GOOGLE_SECRET are set.
          </p>
        ) : null}

        <p className="auth-hint">
          Friends you invite don’t need an account to hang a wish.
        </p>
      </div>
    </main>
  );
}
