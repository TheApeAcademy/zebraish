"use client";

// The 11-second film of Malik's bottle. It plays by itself while it is on screen, with a button to pause it.
import { useEffect, useRef, useState } from "react";

export function BottleFilm() {
  const film = useRef<HTMLVideoElement>(null);
  const paused = useRef(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const v = film.current;
    if (!v) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) paused.current = true;
    v.muted = true; // iPhones only start a film by themselves when it is silent, and React can leave this out of the page
    const play = () => {
      if (!paused.current) void v.play().catch(() => undefined);
    };
    const near = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        v.preload = "auto";
        near.disconnect();
      },
      { rootMargin: "800px 0px" },
    );
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? play() : v.pause()), { threshold: 0.25 });
    near.observe(v);
    io.observe(v);
    return () => {
      near.disconnect();
      io.disconnect();
    };
  }, []);

  const toggle = () => {
    const v = film.current;
    if (!v) return;
    paused.current = !v.paused;
    if (v.paused) void v.play().catch(() => undefined);
    else v.pause();
  };

  return (
    <div className="mfilm">
      <video
        ref={film}
        poster="/zb/work/malik-film.webp"
        muted
        loop
        playsInline
        preload="none"
        aria-label="An 11-second film of the bottle: the patterned gold cap up close, the crown on the back and a full turn"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      >
        <source src="/zb/work/malik-bottle-small.mp4" type="video/mp4" media="(max-width: 760px)" />
        <source src="/zb/work/malik-bottle.mp4" type="video/mp4" />
      </video>
      <button className="townplay" type="button" onClick={toggle} aria-label={playing ? "Pause the film" : "Play the film"}>
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="currentColor">
          <path d={playing ? "M6 4h4v16H6zM14 4h4v16h-4z" : "M7 4l13 8-13 8z"} />
        </svg>
      </button>
    </div>
  );
}
