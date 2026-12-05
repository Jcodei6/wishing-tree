import { TreeGlyph } from "./Icons";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <p className="site-footer__brand">
          <TreeGlyph className="site-footer__mark" />
          Wishing Tree
        </p>
        <p>
          Made for slow, warm Christmases. © {new Date().getFullYear()}
        </p>
        <p className="site-footer__credit">
          Developed by Harvy Jay S.W (Eugene)
        </p>
      </div>
    </footer>
  );
}
