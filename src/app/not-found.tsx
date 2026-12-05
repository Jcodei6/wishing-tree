import Link from "next/link";
import { TreeGlyph } from "@/components/Icons";

export default function NotFound() {
  return (
    <main className="missing page">
      <TreeGlyph className="missing__mark" />
      <p className="eyebrow">Nothing here</p>
      <h1>This tree doesn’t exist.</h1>
      <p>The link may be mistyped, or maybe the tree was never planted.</p>
      <div className="actions">
        <Link className="btn btn-primary" href="/">
          Go home
        </Link>
        <Link className="btn btn-ghost" href="/dashboard">
          Your grove
        </Link>
      </div>
    </main>
  );
}
