import { PackageCheck, RefreshCw, ShieldCheck, Shirt } from "lucide-react";
import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";
import { useEffect, useId, useRef, useState } from "react";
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

const start = [875, 30];
const segments = [
  [
    [780, 30],
    [750, 0],
    [625, 50],
  ],
  [
    [500, 100],
    [480, 130],
    [375, 90],
  ],
  [
    [270, 50],
    [220, 15],
    [125, 45],
  ],
];
const path = `M ${start.join(" ")} ${segments
  .map((segment) => `C ${segment.flat().join(" ")}`)
  .join(" ")}`;
const transitionDuration = 0.85;
const stepDelay = 1600;

function pathCoordinate(progress, axis) {
  const index = Math.min(Math.floor(progress), segments.length - 1);
  const t = progress - index;
  const remaining = 1 - t;
  const from = index === 0 ? start : segments[index - 1][2];
  const [first, second, end] = segments[index];
  return (
    remaining ** 3 * from[axis] +
    3 * remaining ** 2 * t * first[axis] +
    3 * remaining * t ** 2 * second[axis] +
    t ** 3 * end[axis]
  );
}

export function HeroJourney({ children }) {
  const pathMask = useId();
  const journey = useRef(null);
  const isVisible = useInView(journey);
  const [activeStep, setActiveStep] = useState(0);
  const reduceMotion = useReducedMotion();
  const progress = useMotionValue(0);
  const characterLeft = useTransform(
    progress,
    (value) => `${pathCoordinate(value, 0) / 10}%`,
  );
  const characterTop = useTransform(progress, (value) =>
    pathCoordinate(value, 1),
  );

  useEffect(() => {
    const movement = animate(progress, activeStep, {
      duration: reduceMotion ? 0 : transitionDuration,
      ease: [0.45, 0.2, 0.6, 1],
    });
    return () => movement.stop();
  }, [activeStep, progress, reduceMotion]);

  useEffect(() => {
    if (reduceMotion || !isVisible) return;

    const timer = window.setInterval(() => {
      if (!document.hidden) setActiveStep((step) => (step + 1) % steps.length);
    }, stepDelay);
    return () => window.clearInterval(timer);
  }, [isVisible, reduceMotion]);

  return (
    <section
      dir="rtl"
      aria-labelledby="hero-title"
      className="home-first-screen flex flex-col"
    >
      {children}
      <div
        id="piece-journey"
        ref={journey}
        className="relative isolate flex flex-1 items-center scroll-mt-20 lg:scroll-mt-28"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 -top-6 bottom-0 -z-10 overflow-hidden rounded-b-[50%_0.3125rem] lg:-top-12"
        >
          <div className="absolute -inset-x-4 top-3 -bottom-24 -rotate-2 rounded-t-[48%_22%] bg-linear-to-l from-loopie-pink-100/40 via-loopie-gold-100/25 to-loopie-blue-100/50 lg:top-8" />
        </div>
        <SectionContainer as="div" className="py-5">
          <ol className="relative grid grid-cols-2 gap-y-5 text-center lg:grid-cols-4 lg:pb-14">
            <svg
              viewBox="0 0 1000 125"
              preserveAspectRatio="none"
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-[70px] hidden h-[125px] w-full text-loopie-blue-600 lg:block"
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
                strokeOpacity=".4"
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
            <div
              className="pointer-events-none absolute inset-x-0 top-[70px] z-10 hidden lg:block"
              aria-hidden="true"
            >
              <motion.div
                className="absolute -mt-8 grid size-24 -translate-x-1/2 -translate-y-full place-items-center"
                style={{ left: characterLeft, top: characterTop }}
              >
                <span className="absolute -bottom-0.5 h-2 w-3/5 rounded-full bg-loopie-pink-300/50 blur-[3px]" />
                <img
                  src={steps[activeStep].image}
                  alt=""
                  className="relative size-full object-contain"
                />
              </motion.div>
            </div>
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
                        className="absolute bottom-2 grid size-[76px] place-items-center lg:hidden"
                        transition={{
                          layout: {
                            duration: reduceMotion ? 0 : transitionDuration,
                            ease: [0.45, 0, 0.2, 1],
                          },
                        }}
                      >
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute -bottom-0.5 h-2 w-3/5 rounded-full bg-loopie-pink-300/50 blur-[3px]"
                        />
                        <img
                          src={image}
                          alt=""
                          className="relative size-full object-contain"
                        />
                      </motion.div>
                    ) : (
                      <Icon
                        aria-hidden="true"
                        strokeWidth={1.5}
                        className="size-8 text-foreground lg:size-10"
                      />
                    )}
                  </div>
                  <span
                    className={
                      active
                        ? "grid size-8 place-items-center rounded-full bg-loopie-gold-400 text-sm font-bold text-foreground ring-4 ring-loopie-gold-300/40"
                        : "grid size-8 place-items-center rounded-full border border-loopie-pink-300 bg-background text-sm font-bold text-foreground"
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
        </SectionContainer>
      </div>
    </section>
  );
}
