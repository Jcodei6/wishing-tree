import type { CSSProperties } from "react";

const COLORS = ["red", "gold", "green", "ivory"] as const;

/** A small string of twinkling Christmas lights. */
export function LightString() {
  return (
    <div className="light-string" aria-hidden="true">
      {Array.from({ length: 16 }, (_, index) => (
        <span
          key={index}
          className="light-string__bulb"
          data-color={COLORS[index % COLORS.length]}
          style={
            {
              animationDelay: `${-(index % 6) * 0.45}s`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
