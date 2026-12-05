import { redirect } from "next/navigation";
import { SignIn } from "@clerk/nextjs";
import { signInAsGuest } from "@/lib/auth-actions";
import {
  clerkEnabled,
  getSessionUser,
  guestLoginEnabled,
} from "@/lib/session";

export const metadata = { title: "Sign in" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const user = await getSessionUser();

  if (user) {
    redirect("/dashboard");
  }

  const { error } = await searchParams;

  return (
    <main className="auth page">
      <div className="auth-card">
        <p className="eyebrow">Welcome in</p>
        <h1>Let’s plant something.</h1>
        <p>Sign in to create your tree and gather wishes.</p>

        {error === "name" ? (
          <p className="auth-error" role="alert">
            Please tell us what to call you.
          </p>
        ) : null}

        {clerkEnabled ? (
          <SignIn
            routing="hash"
            fallbackRedirectUrl="/dashboard"
            appearance={{
              variables: {
                colorPrimary: "#a3232b",
                colorForeground: "#24301f",
                colorMutedForeground: "#5b6555",
                colorBackground: "transparent",
                borderRadius: "8px",
                fontFamily: "Inter, system-ui, sans-serif",
              },
              elements: {
                rootBox: "auth-clerk",
                card: "auth-clerk__card",
                header: "auth-clerk__header",
                socialButtonsBlockButton: "btn btn-google",
              },
            }}
          />
        ) : guestLoginEnabled ? (
          <>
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
                Continue
              </button>
            </form>
            <p className="auth-hint">
              Local guest sign-in is active because Clerk keys are not set yet.
              Add them to .env.local to use Google sign-in.
            </p>
          </>
        ) : (
          <p className="auth-error" role="alert">
            Sign-in is not configured. Add the Clerk keys to this deployment.
          </p>
        )}

        <p className="auth-hint">
          Friends you invite don’t need an account to hang a wish.
        </p>
      </div>
    </main>
  );
}
