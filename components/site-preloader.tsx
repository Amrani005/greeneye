"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

export default function SitePreloader() {
  const [isExiting, setIsExiting] = useState(false);
  const [isHidden, setIsHidden] = useState(false);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const exitTimer = window.setTimeout(() => setIsExiting(true), 3000);
    const finishTimer = window.setTimeout(() => {
      setIsHidden(true);
      document.body.style.overflow = previousOverflow;
    }, 3700);

    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(finishTimer);
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  if (isHidden) return null;

  return (
    <div
      className={`site-preloader${isExiting ? " is-exiting" : ""}`}
      role="status"
      aria-label="Bienvenue chez GREEN EYE"
      aria-hidden={isExiting}
    >
      <div className="site-preloader-content">
        <Image
          className="site-preloader-logo"
          src="/assets/seed-images/green_eye_glasses_logo_white.svg"
          alt="GREEN EYE"
          width={280}
          height={155}
          priority
        />
        <p className="site-preloader-welcome">Bienvenue chez GREEN EYE</p>
        <p className="site-preloader-label">MAISON D&apos;OPTIQUE</p>
        <div className="site-preloader-track" aria-hidden="true"><span /></div>
      </div>
    </div>
  );
}
