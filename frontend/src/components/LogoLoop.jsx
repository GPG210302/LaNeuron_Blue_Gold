import { useEffect, useRef, useState } from "react";
import logo from "../assets/logo-header.webp";
import logoWebm from "../assets/laneuron-logo-3d.webm"; // Chrome, Edge, Firefox, Android
import logoMov from "../assets/laneuron-logo-3d.mov"; // Safari, iPhone, iPad

// ----- Settings you can change -----
const FIRST_DELAY = 2000; // wait before the first spin (milliseconds)
const REST_TIME = 5000; // still logo between spins (milliseconds)
const ZOOM_BIG = 1.18; // zoom on the large Home page logo
const ZOOM_SMALL = 1.08; // zoom on the small menu bar logo
// -----------------------------------

export const LogoLoop = ({ big, className = "" }) => {
  const videoRef = useRef(null);
  const [src, setSrc] = useState(null);
  const [playing, setPlaying] = useState(false);

  // 1. Load the right video quietly, after the page is up.
  useEffect(() => {
    // Keep the still logo for the build's page snapshots and for
    // visitors who have "Reduce motion" switched on.
    if (navigator.webdriver) return undefined;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return undefined;

    let cancelled = false;
    let url;
    const isApple = /apple/i.test(navigator.vendor || "");

    const timer = setTimeout(async () => {
      try {
        const res = await fetch(isApple ? logoMov : logoWebm);
        if (!res.ok) return;
        const data = await res.arrayBuffer();
        if (cancelled) return;
        url = URL.createObjectURL(
          new Blob([data], { type: isApple ? "video/quicktime" : "video/webm" })
        );
        setSrc(url);
      } catch {
        // Video could not load: the still logo simply stays.
      }
    }, FIRST_DELAY);

    return () => {
      cancelled = true;
      clearTimeout(timer);
      if (url) URL.revokeObjectURL(url);
    };
  }, []);

  // 2. Spin once, rest, repeat.
  useEffect(() => {
    const video = videoRef.current;
    if (!src || !video) return undefined;

    let timer;
    let stopped = false;
    video.muted = true;
    video.defaultMuted = true;

    const rest = () => {
      if (stopped) return;
      setPlaying(false);
      clearTimeout(timer);
      timer = setTimeout(spin, REST_TIME);
    };

    const spin = async () => {
      try {
        video.currentTime = 0;
        await video.play();
        if (!stopped) setPlaying(true);
      } catch {
        rest(); // e.g. iPhone Low Power Mode: stay still, try again later
      }
    };

    const onVisible = () => {
      if (!document.hidden && video.paused && !video.ended && video.currentTime > 0) {
        video.play().catch(rest);
      }
    };

    video.addEventListener("ended", rest);
    document.addEventListener("visibilitychange", onVisible);
    spin();

    return () => {
      stopped = true;
      clearTimeout(timer);
      video.removeEventListener("ended", rest);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [src]);

  const zoom = big ? ZOOM_BIG : ZOOM_SMALL;

  return (
    <span
      style={{
        position: "relative",
        display: "inline-block",
        flexShrink: 0,
        transformOrigin: "top left",
        transform: playing ? `scale(${zoom})` : "scale(1)",
        transition: "transform 700ms ease-in-out",
      }}
    >
      <img
        src={logo}
        alt="La Neuron – STEAM Academy"
        className={className}
        style={{
          opacity: playing ? 0 : 1,
          // The still logo hides only after the video has faded in on top of it.
          transitionDelay: playing ? "250ms" : "0ms",
        }}
      />
      {src && (
        <video
          ref={videoRef}
          src={src}
          muted
          playsInline
          disablePictureInPicture
          preload="auto"
          aria-hidden="true"
          tabIndex={-1}
          style={{
            position: "absolute",
            left: "-13.99%",
            top: "-7.33%",
            width: "127.23%",
            height: "auto",
            maxWidth: "none",
            pointerEvents: "none",
            opacity: playing ? 1 : 0,
            transition: "opacity 300ms ease",
          }}
        />
      )}
    </span>
  );
};
