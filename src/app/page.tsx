import Image from "next/image";
import Link from "next/link";
import { getSessionUser } from "@/lib/session";
import {
  GiftIcon,
  LinkIcon,
  TreeGlyph,
} from "@/components/Icons";

export default async function HomePage() {
  const user = await getSessionUser();
  const ctaHref = user ? "/dashboard" : "/login";

  return (
    <main>
      <section className="hero page">
        <div className="hero-copy">
          <p className="eyebrow">A Christmas keepsake</p>
          <h1>
            Plant a tree.
            <br />
            Fill it with <em>wishes</em>.
          </h1>
          <p className="lede">
            Invite the people you love to hang a sealed wish on your tree. On
            Christmas morning, open them together.
          </p>
          <div className="actions">
            <Link className="btn btn-primary" href={ctaHref}>
              Plant your tree
            </Link>
            <a className="btn btn-ghost" href="#how">
              See how it works
            </a>
          </div>
          <p className="fineprint">
            Free to use · No app to install · One link to share
          </p>
        </div>

        <div className="hero-art">
          <span className="hero-spark hero-spark--one" aria-hidden="true">
            ✦
          </span>
          <span className="hero-spark hero-spark--two" aria-hidden="true">
            ✦
          </span>
          <span className="hero-spark hero-spark--three" aria-hidden="true">
            ✦
          </span>
          <Image
            src="/christmas-tree.png"
            alt=""
            width={360}
            height={360}
            priority
            className="hero-tree"
          />
        </div>
      </section>

      <section id="how" className="how page" aria-labelledby="how-title">
        <div className="section-head">
          <div>
            <p className="eyebrow">How it works</p>
            <h2 id="how-title">Three little steps</h2>
          </div>
          <p className="section-head__note">
            A minute to plant. A whole December of warmth.
          </p>
        </div>

        <ol className="steps">
          <li className="step">
            <span className="step__icon" aria-hidden="true">
              <TreeGlyph />
            </span>
            <span className="step__num">One</span>
            <h3>Plant your tree</h3>
            <p>
              Sign in with Google or a guest name, then give your tree a name.
              It is ready in seconds.
            </p>
          </li>
          <li className="step">
            <span className="step__icon" aria-hidden="true">
              <LinkIcon />
            </span>
            <span className="step__num">Two</span>
            <h3>Share one link</h3>
            <p>
              Send it to family and friends. They hang an ornament and a wish —
              no account needed.
            </p>
          </li>
          <li className="step">
            <span className="step__icon" aria-hidden="true">
              <GiftIcon />
            </span>
            <span className="step__num">Three</span>
            <h3>Open them together</h3>
            <p>
              Every wish stays sealed until Christmas morning. Then the whole
              tree opens at once.
            </p>
          </li>
        </ol>
      </section>

      <section className="closing page">
        <p className="eyebrow">Start a tradition</p>
        <h2>
          Somewhere on this tree is a wish <em>just for you</em>.
        </h2>
        <p>
          Plant a tree in a minute and share a little warmth this December.
        </p>
        <Link className="btn btn-primary" href={ctaHref}>
          {user ? "Go to your grove" : "Plant your tree"}
        </Link>
      </section>
    </main>
  );
}
