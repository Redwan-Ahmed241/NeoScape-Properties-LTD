import type React from "react";
import { useEffect, useRef } from "react";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";

type BackgroundVideoProps = React.VideoHTMLAttributes<HTMLVideoElement>;

export default function BackgroundVideo({
  autoPlay = true,
  loop = true,
  muted = true,
  playsInline = true,
  children,
  ...rest
}: BackgroundVideoProps) {
  const reducedMotion = usePrefersReducedMotion();
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    if (reducedMotion) {
      el.pause();
    } else if (autoPlay) {
      el.play().catch(() => {
        // Ignore browser autoplay policy rejection
      });
    }
  }, [reducedMotion, autoPlay]);

  return (
    <video
      ref={videoRef}
      autoPlay={reducedMotion ? false : autoPlay}
      loop={reducedMotion ? false : loop}
      muted={muted}
      playsInline={playsInline}
      aria-hidden="true"
      {...rest}
    >
      {children}
    </video>
  );
}
