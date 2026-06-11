"use client";

import { useEffect } from "react";

/** Registers the service worker (production only). */
export function PWARegister() {
  useEffect(() => {
    if (
      process.env.NODE_ENV === "production" &&
      "serviceWorker" in navigator
    ) {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        // offline support is progressive enhancement — never block the app
      });
    }
  }, []);
  return null;
}
