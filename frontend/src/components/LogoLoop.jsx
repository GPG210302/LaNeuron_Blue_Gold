import { useEffect, useRef, useState } from "react";
import logo from "../assets/logo-header.webp";
import logoWebm from "../assets/laneuron-logo-3d.webm"; // Chrome, Edge, Firefox, Android
import logoMov from "../assets/laneuron-logo-3d.mov"; // Safari, iPhone, iPad
import logoAnim from "../assets/laneuron-logo-3d-backup.webp"; // backup if a video is refused

// ----- Settings you can change -----
const FIRST_DELAY = 2000; // wait before the first spin (milliseconds)
const REST_TIME = 5000; // still logo between spins (milliseconds)
const ZOOM_BIG = 1.18; // zoom on the large Home page logo
const ZOOM_SMALL = 1.08; // zoom on the small menu bar logo
// -----------------------------------

const SPIN_TIME = 7000; // length of the animation itself
const PLAY_TIMEOUT = 4000; // give up on a video that never starts

const overlayStyle = (playing) => ({
  position: "absolute",
  left: "-13.99%",
  top: "-7.33%",
  width: "127.23%",
  height: "auto",
  maxWidth: "none",
  pointerEvents: "none",
  opacity: playing ? 1 : 0,
  transition: "opacity 300ms ease",
});

const loadBlob = async (path, type) => {
  const res = await fetch(path);
  if (!res.ok) throw new Error(`file error ${res.status}`);
  return new Blob([await res.arrayBuffer()], { type });
};

export const LogoLoop = ({ big, className = "" }) => {
  const videoRef = useRef(null);
  const [videoUrl, setVideoUrl] = useState(null);
  const [useBackup, setUseBackup] = useState(false);
  const [backupUrl, setBackupUrl] = useState(null);
  const [playing, setPlaying] = useState(false);
  const [note, setNote] = useState("starting");
  const [showNote, setShowNote] = useState(false);

  // 1. Load the right video quietly, after the page is up.
  useEffect(() => {
    // Keep the still logo for the build's page snapshots.
    if (navigator.webdriver) return undefined;
    setShowNote(window.location.search.includes("logotest"));

    // Respect visitors who have "Reduce motion" switched on.
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      setNote("still: Reduce Motion is ON");
      return undefined;
    }

    let cancelled = false;
    let url;
    const isApple = /apple/i.test(navigator.vendor || "");

    const timer = setTimeout(async () => {
      try {
        const blob = await loadBlob(
          isApple ? logoMov : logoWebm,
          isApple ? "video/quicktime" : "video/webm"
        );
        if (cancelled) return;
        url = URL.createObjectURL(blob);
        setVideoUrl(url);
      } catch (err) {
        if (cancelled) return;
        setNote(`backup: video load: ${err.message}`);
        setUseBackup(true);
      }
    }, FIRST_DELAY);

    return () => {
      cancelled = true;
      clearTimeout(timer);
      if (url) URL.revokeObjectURL(url);
    };
  }, []);

  // 2. Normal way: play the video once, rest, repeat.
  useEffect(() => {
    const video = videoRef.current;
    if (!videoUrl || useBackup || !video) return undefined;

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
      if (document.hidden) {
        rest();
        return;
      }
      let giveUp;
      try {
        video.currentTime = 0;
        await Promise.race([
          video.play(),
          new Promise((_, reject) => {
            giveUp = setTimeout(() => reject(new Error("did not start")), PLAY_TIMEOUT);
          }),
        ]);
        if (stopped) return;
        setNote("video playing");
        setPlaying(true);
      } catch (err) {
        if (stopped) return;
        if (document.hidden) {
          rest();
          return;
        }
        // e.g. iPhone Low Power Mode refuses videos: switch to the backup.
        setNote(`backup: ${err.name}: ${err.message}`.slice(0, 90));
        setPlaying(false);
        setUseBackup(true);
      } finally {
        clearTimeout(giveUp);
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
  }, [videoUrl, useBackup]);

  // 3. Backup way: an animated picture, which phones do not block.
  useEffect(() => {
    if (!useBackup) return undefined;

    let stopped = false;
    let timer;
    let url;

    const cycle = (blob) => {
      if (stopped) return;
      if (url) URL.revokeObjectURL(url);
      url = URL.createObjectURL(blob); // a fresh address restarts the animation
      const picture = new Image();
      picture.onload = () => {
        if (stopped) return;
        setBackupUrl(url);
        setPlaying(true);
        timer = setTimeout(() => {
          setPlaying(false);
          timer = setTimeout(() => cycle(blob), REST_TIME);
        }, SPIN_TIME);
      };
      picture.onerror = () => setNote("backup picture could not be shown");
      picture.src = url;
    };

    loadBlob(logoAnim, "image/webp")
      .then(cycle)
      .catch((err) => setNote(`backup failed: ${err.message}`));

    return () => {
      stopped = true;
      clearTimeout(timer);
      if (url) URL.revokeObjectURL(url);
    };
  }, [useBackup]);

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
          // The still logo hides only after the animation has faded in on top of it.
          transitionDelay: playing ? "250ms" : "0ms",
        }}
      />
      {videoUrl && !useBackup && (
        <video
          ref={videoRef}
          src={videoUrl}
          muted
          playsInline
          disablePictureInPicture
          preload="auto"
          aria-hidden="true"
          tabIndex={-1}
          style={overlayStyle(playing)}
        />
      )}
      {useBackup && backupUrl && (
        <img key={backupUrl} src={backupUrl} alt="" aria-hidden="true" style={overlayStyle(playing)} />
      )}
      {showNote && (
        <span
          style={{
            position: "fixed",
            left: 8,
            top: 260,
            zIndex: 99,
            padding: "6px 10px",
            background: "#0F172A",
            color: "#fff",
            font: "14px sans-serif",
          }}
        >
          {note}
        </span>
      )}
    </span>
  );
};
