import { useEffect, useState } from "react";

export function useCountdown(endsAt) {
  const [now, setNow] = useState(Date.now);

  useEffect(() => {
    if (Date.now() >= endsAt) return;

    const timer = window.setInterval(() => {
      const currentTime = Date.now();
      setNow(currentTime);
      if (currentTime >= endsAt) window.clearInterval(timer);
    }, 1000);

    return () => window.clearInterval(timer);
  }, [endsAt]);

  const seconds = Math.max(0, Math.ceil((endsAt - now) / 1000));

  return [
    Math.floor(seconds / 86400),
    Math.floor(seconds / 3600) % 24,
    Math.floor(seconds / 60) % 60,
    seconds % 60,
  ].map((value) => String(value).padStart(2, "0"));
}
