"use client";

import { useEffect, useRef, useState } from "react";

export default function HomeVideoFrame({ src, title }) {
  const container = useRef(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!window.IntersectionObserver) {
      setReady(true);
      return;
    }

    // Give the native player time to load before it comes into view.
    // Keep it mounted afterwards so scrolling never interrupts playback.
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        observer.disconnect();
        setReady(true);
      }
    }, { rootMargin: "1200px 0px" });
    observer.observe(container.current);
    return () => observer.disconnect();
  }, []);

  const player = {
    src,
    title,
    loading: "lazy",
    className: "absolute inset-0 h-full w-full",
    allow: "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture",
    allowFullScreen: true,
  };

  return (
    <div
      ref={container}
      className="relative w-full overflow-hidden rounded-t-3xl bg-black"
      style={{ aspectRatio: "16 / 9" }}
    >
      {/* Keep the same iframe and URL for Analytics discovery. A static local
          document takes precedence over src until the player is nearby. */}
      <iframe
        {...player}
        srcDoc={ready ? undefined : "<!doctype html><body style='background:black'></body>"}
        tabIndex={ready ? undefined : -1}
        aria-hidden={ready ? undefined : true}
      />
      <noscript><iframe {...player} /></noscript>
    </div>
  );
}
