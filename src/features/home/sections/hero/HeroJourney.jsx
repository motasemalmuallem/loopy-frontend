import {
  PackageCheck,
  Pause,
  Play,
  RefreshCw,
  ShieldCheck,
  Shirt,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useEffect, useId, useState } from "react";
import clothes from "@/assets/icons/clothes.svg";
import clean from "@/assets/icons/clean.svg";
import teddy from "@/assets/icons/teddy.svg";
import jump from "@/assets/icons/jump.svg";
import { SectionContainer } from "@/shared/components/SectionContainer";

const steps = [
  {
    number: "١",
    title: "منستلمها",
    description: "منفحص كل قطعة بعناية",
    image: clothes,
    Icon: Shirt,
  },
  {
    number: "٢",
    title: "منعتني فيها",
    description: "تنظيف وعناية قبل كل استخدام",
    image: clean,
    Icon: ShieldCheck,
  },
  {
    number: "٣",
    title: "منغلّفها",
    description: "تغليف مرتّب يحافظ عليها",
    image: teddy,
    Icon: PackageCheck,
  },
  {
    number: "٤",
    title: "منوصّلها ومنبدّلها",
    description: "مقاس جديد مع كل مرحلة",
    image: jump,
    Icon: RefreshCw,
  },
];

const path = "M 875 30 C 780 30 750 0 625 50 S 480 130 375 90 S 220 15 125 45";
const transitionDuration = 1;

export function HeroJourney({ children }) {
  const pathMask = useId();
  const [activeStep, setActiveStep] = useState(0);
  const reduceMotion = useReducedMotion();
  const [playback, setPlayback] = useState(null);
  const playing = playback ?? !reduceMotion;

  useEffect(() => {
    if (!playing) return;

    const timer = window.setInterval(() => {
      if (!document.hidden) setActiveStep((step) => (step + 1) % steps.length);
    }, 3000);
    return () => window.clearInterval(timer);
  }, [playing]);

  return (
    <section dir="rtl" aria-labelledby="hero-title">
      {children}
      <div
        id="piece-journey"
        className="relative isolate scroll-mt-20 lg:scroll-mt-28"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 -top-8 bottom-0 -z-10 overflow-hidden rounded-b-[50%_0.3125rem] lg:-top-16"
        >
          <div className="absolute -inset-x-4 top-3 -bottom-24 -rotate-2 rounded-t-[48%_22%] bg-loopie-blue-100/30 lg:top-8" />
        </div>
        <SectionContainer as="div" className="py-6">
          <ol className="relative grid grid-cols-2 gap-y-5 text-center lg:grid-cols-4 lg:pb-14">
            <svg
              viewBox="0 0 1000 125"
              preserveAspectRatio="none"
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-[70px] hidden h-[125px] w-full text-primary lg:block"
            >
              <mask
                id={pathMask}
                maskUnits="userSpaceOnUse"
                x="0"
                y="0"
                width="1000"
                height="125"
              >
                <rect width="1000" height="125" fill="white" />
                <circle cx="875" cy="30" r="29" />
                <circle cx="625" cy="50" r="29" />
                <circle cx="375" cy="90" r="29" />
                <circle cx="125" cy="45" r="29" />
              </mask>
              <path
                d={path}
                mask={`url(#${pathMask})`}
                fill="none"
                stroke="currentColor"
                strokeOpacity=".3"
                strokeWidth="2"
                strokeDasharray="7 8"
              />
              <motion.path
                d={path}
                mask={`url(#${pathMask})`}
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                initial={false}
                animate={{ pathLength: activeStep / (steps.length - 1) }}
                transition={{ duration: reduceMotion ? 0 : transitionDuration }}
              />
            </svg>
            {steps.map(({ number, title, description, image, Icon }, index) => {
              const active = activeStep === index;
              return (
                <li
                  key={number}
                  aria-current={active ? "step" : undefined}
                  className="relative flex flex-col items-center px-1 lg:nth-of-type-2:translate-y-5 lg:nth-of-type-3:translate-y-15 lg:nth-of-type-4:translate-y-[15px]"
                >
                  <div className="relative mb-2 grid h-[76px] w-full place-items-center">
                    {active ? (
                      <motion.div
                        layoutId="hero-journey-character"
                        className="absolute bottom-2 grid size-[76px] place-items-center lg:size-24"
                        transition={{
                          layout: {
                            duration: reduceMotion ? 0 : transitionDuration,
                            ease: [0.45, 0, 0.2, 1],
                          },
                        }}
                      >
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute -bottom-0.5 h-2 w-3/5 rounded-full bg-primary/20 blur-[3px]"
                        />
                        <motion.img
                          src={image}
                          alt=""
                          className="relative size-full object-contain"
                          animate={{
                            y: playing && !reduceMotion ? [0, -7, 0] : 0,
                          }}
                          transition={
                            playing && !reduceMotion
                              ? {
                                  duration: 2,
                                  repeat: Infinity,
                                  ease: "easeInOut",
                                }
                              : { duration: 0 }
                          }
                        />
                      </motion.div>
                    ) : (
                      <Icon
                        aria-hidden="true"
                        strokeWidth={1.5}
                        className="size-8 text-primary/55 lg:size-10"
                      />
                    )}
                  </div>
                  <span
                    className={
                      active
                        ? "grid size-8 place-items-center rounded-full bg-primary text-sm font-bold text-primary-foreground ring-4 ring-primary/10"
                        : "grid size-8 place-items-center rounded-full border border-primary/25 bg-background text-sm font-bold text-primary"
                    }
                  >
                    {number}
                  </span>
                  <h2 className="mt-2 text-base font-extrabold lg:text-xl">
                    {title}
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {description}
                  </p>
                  <button
                    type="button"
                    aria-label={title}
                    aria-pressed={active}
                    onClick={() => setActiveStep(index)}
                    className="absolute inset-0 rounded-xl"
                  />
                </li>
              );
            })}
          </ol>
          <div className="mx-auto mt-5 flex w-fit items-center gap-4 rounded-full border border-primary/15 bg-background/70 px-5 py-2 text-sm font-bold">
            رحلة القطعة مع لوبي
            <span className="flex items-center gap-1.5" aria-hidden="true">
              {steps.map(({ number }, index) => (
                <span
                  key={number}
                  className={
                    index === activeStep
                      ? "h-1.5 w-5 rounded-full bg-primary"
                      : "size-1.5 rounded-full bg-primary/25"
                  }
                />
              ))}
            </span>
            <button
              type="button"
              aria-label={playing ? "إيقاف حركة لوبي" : "تشغيل حركة لوبي"}
              onClick={() => setPlayback(!playing)}
              className="grid size-9 place-items-center rounded-full border border-primary/20 text-primary hover:bg-primary/10"
            >
              {playing ? (
                <Pause aria-hidden="true" className="size-4" />
              ) : (
                <Play aria-hidden="true" className="size-4" />
              )}
            </button>
          </div>
        </SectionContainer>
      </div>
    </section>
  );
}
