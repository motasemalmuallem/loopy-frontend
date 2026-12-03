import { Play, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { LoopieMascot } from "@/shared/components/LoopieMascot/LoopieMascot";

export function ProductWelcome() {
  const [state, setState] = useState("waiting");
  const trigger = useRef(null);
  const bubbleId = useId();
  const open = state === "open";

  useEffect(() => {
    const products = document.getElementById("products");
    if (!products) return;

    let timer;
    const observer = new IntersectionObserver(
      ([entry]) => {
        window.clearTimeout(timer);
        if (entry.isIntersecting) {
          timer = window.setTimeout(() => {
            setState("open");
            observer.disconnect();
          }, 1000);
        }
      },
      { rootMargin: "0px 0px -15% 0px" },
    );
    observer.observe(products);
    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
    };
  }, []);

  function close() {
    setState("closed");
    trigger.current?.focus();
  }

  if (state === "waiting") return null;

  return (
    <div
      dir="ltr"
      className="flex min-h-36 max-w-full items-end gap-1 motion-safe:animate-in motion-safe:fade-in motion-safe:duration-300"
      onKeyDown={(event) => {
        if (open && event.key === "Escape") close();
      }}
    >
      {open && (
        <aside
          id={bubbleId}
          dir="rtl"
          aria-label="تحيّة لوبي"
          className="relative isolate grid h-36 w-52 min-w-0 place-content-center justify-items-center gap-1 text-center text-primary motion-safe:animate-in motion-safe:fade-in motion-safe:duration-500"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 208 144"
            className="pointer-events-none absolute inset-0 -z-10 size-full fill-primary-foreground stroke-primary"
          >
            <path
              strokeWidth="5"
              strokeLinejoin="round"
              d="M37 134C20 134 8 123 9 107C1 94 3 73 18 62C20 43 40 27 68 28C86 15 112 15 132 28C153 24 179 36 183 57C201 66 207 88 199 102C201 120 186 134 168 134Z"
            />
            <circle cx="7" cy="101" r="5" strokeWidth="3" />
          </svg>
          <button
            type="button"
            onClick={close}
            aria-label="إغلاق تحيّة لوبي"
            className="absolute end-3 top-1 grid size-8 place-items-center rounded-full border border-primary/25 bg-background hover:bg-muted"
          >
            <X aria-hidden="true" className="size-4" />
          </button>
          <p className="mt-4 text-label">هل طفلك قريب؟</p>
          <p className="text-caption">دعني أغنّي لطفلك!</p>
          <button
            type="button"
            disabled
            aria-label="تشغيل الأغنية غير متاح حالياً"
            title="الأغنية قريباً"
            className="mt-1 grid size-9 place-items-center rounded-full border-2 border-accent bg-primary text-primary-foreground"
          >
            <Play aria-hidden="true" className="size-4 fill-current" />
          </button>
        </aside>
      )}
      <button
        ref={trigger}
        type="button"
        aria-label={open ? "طيّ تحيّة لوبي" : "فتح تحيّة لوبي"}
        aria-expanded={open}
        aria-controls={open ? bubbleId : undefined}
        onClick={() => (open ? close() : setState("open"))}
        className={`relative order-first grid shrink-0 place-items-center overflow-hidden focus-visible:outline-offset-[-2px] ${open ? "h-28 w-20 sm:h-32 sm:w-24" : "h-16 w-13"}`}
      >
        <LoopieMascot
          pose="left-peek"
          className={`absolute left-0 max-w-none [&_.loopie-mascot]:h-full! [&_.loopie-mascot]:w-full! ${open ? "h-28 w-25 -translate-x-4 sm:h-32 sm:w-30 sm:-translate-x-5" : "h-16 w-15 -translate-x-2 [&_svg_*]:animate-none!"}`}
        />
      </button>
    </div>
  );
}
