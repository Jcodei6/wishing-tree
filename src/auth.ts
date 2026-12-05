import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";

const googleId = process.env.AUTH_GOOGLE_ID;
const googleSecret = process.env.AUTH_GOOGLE_SECRET;

/** Google sign-in appears automatically once OAuth credentials are set. */
export const googleAuthEnabled = Boolean(googleId && googleSecret);

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
  providers: [
    ...(googleId && googleSecret
      ? [
          Google({
            clientId: googleId,
            clientSecret: googleSecret,
          }),
        ]
      : []),
    Credentials({
      id: "guest",
      name: "Guest",
      credentials: {
        name: { label: "Your name", type: "text" },
      },
      authorize(credentials) {
        const name =
          typeof credentials?.name === "string"
            ? credentials.name.trim().slice(0, 40)
            : "";

        if (!name) {
          return null;
        }

        const handle =
          name
            .toLowerCase()
            .normalize("NFKD")
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-+|-+$/g, "") || "friend";

        return {
          id: `guest:${handle}`,
          name,
          email: `${handle}@guest.local`,
        };
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user?.id) {
        token.uid = user.id;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id =
          (typeof token.uid === "string" ? token.uid : undefined) ??
          token.sub ??
          "";
      }
      return session;
    },
  },
});
