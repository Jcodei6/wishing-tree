import type { CSSProperties } from "react";

const TINTS = ["#fffdf7", "#ecd9a8", "#d6e6da"];

/** Decorative falling snow, drawn with CSS only. */
export function Snowfall() {
  return (
    <div className="snowfall" aria-hidden="true">
      {Array.from({ length: 24 }, (_, index) => {
        const size = 4 + (index % 4) * 2;
        const style: CSSProperties = {
          left: `${(index * 41 + 7) % 100}%`,
          width: `${size}px`,
          height: `${size}px`,
          opacity: 0.3 + (index % 5) * 0.13,
          backgroundColor: TINTS[index % TINTS.length],
          animationDuration: `${13 + (index % 7) * 3}s`,
          animationDelay: `${-((index * 1.9) % 16)}s`,
        };

        return <span key={index} className="snowflake" style={style} />;
      })}
    </div>
  );
}
