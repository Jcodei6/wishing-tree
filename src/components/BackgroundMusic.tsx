"use client";

import { useEffect, useRef, useState } from "react";
import { MusicIcon, MusicOffIcon } from "./Icons";

const VOLUME = 0.32;

/**
 * Looping background music. Browsers block unmuted autoplay, so we try
 * immediately and fall back to starting on the first interaction.
 */
export function BackgroundMusic() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;

    if (!audio) {
      return;
    }

    audio.volume = VOLUME;
    let disposed = false;

    const removeListeners = () => {
      window.removeEventListener("pointerdown", onGesture);
      window.removeEventListener("keydown", onGesture);
      window.removeEventListener("touchstart", onGesture);
    };

    const onGesture = (event: Event) => {
      if (
        event.target instanceof Element &&
        event.target.closest(".music-toggle")
      ) {
        return;
      }

      audio
        .play()
        .then(() => {
          setPlaying(true);
          removeListeners();
        })
        .catch(() => {});
    };

    audio
      .play()
      .then(() => setPlaying(true))
      .catch(() => {
        if (disposed) {
          return;
        }
        window.addEventListener("pointerdown", onGesture);
        window.addEventListener("keydown", onGesture);
        window.addEventListener("touchstart", onGesture);
      });

    return () => {
      disposed = true;
      removeListeners();
    };
  }, []);

  function toggle() {
    const audio = audioRef.current;

    if (!audio) {
      return;
    }

    if (audio.paused) {
      audio
        .play()
        .then(() => setPlaying(true))
        .catch(() => {});
    } else {
      audio.pause();
      setPlaying(false);
    }
  }

  return (
    <>
      <audio
        ref={audioRef}
        src="/jingle-bells.mp3"
        loop
        preload="auto"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
      <button
        type="button"
        className={`music-toggle${playing ? " music-toggle--on" : ""}`}
        onClick={toggle}
        aria-label={playing ? "Pause music" : "Play music"}
        title={playing ? "Pause music" : "Play music"}
      >
        {playing ? <MusicIcon /> : <MusicOffIcon />}
      </button>
    </>
  );
}
