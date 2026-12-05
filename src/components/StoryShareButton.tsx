"use client";

import { useState } from "react";
import { CheckIcon, ImageIcon } from "./Icons";

const WIDTH = 1080;
const HEIGHT = 1920;

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`Could not load ${src}`));
    image.src = src;
  });
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = "";

  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }

  if (line) {
    lines.push(line);
  }

  return lines;
}

function drawCenteredLines(
  ctx: CanvasRenderingContext2D,
  lines: string[],
  x: number,
  y: number,
  lineHeight: number,
) {
  lines.forEach((line, index) => {
    ctx.fillText(line, x, y + index * lineHeight);
  });
}

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const field = document.createElement("textarea");
      field.value = text;
      field.style.position = "fixed";
      field.style.opacity = "0";
      document.body.appendChild(field);
      field.select();
      const copied = document.execCommand("copy");
      field.remove();
      return copied;
    } catch {
      return false;
    }
  }
}

export function StoryShareButton({
  url,
  title,
  slug,
}: {
  url: string;
  title: string;
  slug: string;
}) {
  const [status, setStatus] = useState<"idle" | "working" | "done" | "error">(
    "idle",
  );
  const [copied, setCopied] = useState(false);

  async function handleClick() {
    if (status === "working") {
      return;
    }

    setStatus("working");
    setCopied(await copyText(url));

    try {
      await document.fonts.ready;
      await Promise.all([
        document.fonts.load('800 92px "Playfair Display"'),
        document.fonts.load('300 44px "Inter"'),
        document.fonts.load('500 36px "Inter"'),
      ]);

      const tree = await loadImage("/christmas-tree.png");
      const canvas = document.createElement("canvas");
      canvas.width = WIDTH;
      canvas.height = HEIGHT;
      const ctx = canvas.getContext("2d");

      if (!ctx) {
        throw new Error("Canvas is not available");
      }

      // Warm paper background with soft green and red washes.
      ctx.fillStyle = "#fbf7ee";
      ctx.fillRect(0, 0, WIDTH, HEIGHT);

      const green = ctx.createRadialGradient(940, 180, 0, 940, 180, 720);
      green.addColorStop(0, "rgba(47, 107, 74, 0.16)");
      green.addColorStop(1, "rgba(47, 107, 74, 0)");
      ctx.fillStyle = green;
      ctx.fillRect(0, 0, WIDTH, HEIGHT);

      const red = ctx.createRadialGradient(90, 1700, 0, 90, 1700, 760);
      red.addColorStop(0, "rgba(163, 35, 43, 0.1)");
      red.addColorStop(1, "rgba(163, 35, 43, 0)");
      ctx.fillStyle = red;
      ctx.fillRect(0, 0, WIDTH, HEIGHT);

      // Inner frame.
      ctx.strokeStyle = "rgba(30, 77, 53, 0.28)";
      ctx.lineWidth = 2;
      ctx.strokeRect(56, 56, WIDTH - 112, HEIGHT - 112);

      // Tree artwork.
      const treeSize = 760;
      ctx.drawImage(
        tree,
        (WIDTH - treeSize) / 2,
        250,
        treeSize,
        treeSize,
      );

      // Small gold sparks around the tree.
      const sparks: Array<[number, number, number]> = [
        [190, 380, 7],
        [900, 470, 5],
        [150, 780, 5],
        [930, 830, 7],
        [240, 980, 4],
      ];
      for (const [x, y, radius] of sparks) {
        ctx.beginPath();
        ctx.fillStyle = "rgba(183, 140, 59, 0.75)";
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // Title.
      ctx.textAlign = "center";
      ctx.fillStyle = "#123425";
      ctx.font = '800 92px "Playfair Display", Georgia, serif';
      const titleLines = wrapLines(ctx, title, 860).slice(0, 3);
      drawCenteredLines(ctx, titleLines, WIDTH / 2, 1180, 104);

      // Subtitle.
      ctx.fillStyle = "#5b6555";
      ctx.font = '300 44px "Inter", system-ui, sans-serif';
      drawCenteredLines(
        ctx,
        [
          "Hang a wish on our tree.",
          "Open them together on Christmas morning.",
        ],
        WIDTH / 2,
        1180 + titleLines.length * 104 + 56,
        62,
      );

      // Link pill.
      const pillText = url.replace(/^https?:\/\//, "");
      ctx.font = '500 36px "Inter", system-ui, sans-serif';
      const pillWidth = Math.min(
        WIDTH - 240,
        ctx.measureText(pillText).width + 120,
      );
      const pillX = (WIDTH - pillWidth) / 2;
      const pillY = 1660;
      const pillHeight = 92;

      ctx.fillStyle = "#fffdf7";
      ctx.strokeStyle = "rgba(30, 77, 53, 0.32)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(pillX, pillY, pillWidth, pillHeight, pillHeight / 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#1e4d35";
      ctx.textAlign = "center";
      ctx.fillText(pillText, WIDTH / 2, pillY + 59);

      // Footer brand.
      ctx.fillStyle = "#a3232b";
      ctx.font = '600 30px "Inter", system-ui, sans-serif';
      ctx.fillText("WISHING TREE", WIDTH / 2, 1815);

      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/png"),
      );

      if (!blob) {
        throw new Error("Could not create the image");
      }

      const href = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = href;
      link.download = `wishing-tree-${slug}.png`;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(href), 4000);

      setStatus("done");
    } catch {
      setStatus("error");
    }
  }

  const note =
    status === "working"
      ? "Making your story image…"
      : status === "done"
        ? copied
          ? "Link copied · image saved"
          : "Image saved — copy the link below"
        : status === "error"
          ? "Couldn’t create the image. Please try again."
          : "A ready-to-post 1080×1920 image for your story.";

  return (
    <div className="story-share">
      <button
        type="button"
        className="btn btn-ghost story-share__btn"
        onClick={handleClick}
        disabled={status === "working"}
      >
        {status === "done" ? (
          <CheckIcon className="btn__icon" />
        ) : (
          <ImageIcon className="btn__icon" />
        )}
        {status === "working" ? "Making your image…" : "Save story image"}
      </button>
      <span className="share__note" role="status" aria-live="polite">
        {note}
      </span>
      {status === "done" && !copied ? (
        <span className="share__fallback">{url}</span>
      ) : null}
    </div>
  );
}
