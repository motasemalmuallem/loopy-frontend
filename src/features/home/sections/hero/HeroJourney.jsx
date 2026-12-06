import {
  ArrowDownLeft,
  ArrowDownRight,
  ArrowUpLeft,
  ArrowUpRight,
  PackageCheck,
  ShieldCheck,
  Shirt,
  Truck,
} from "lucide-react";
import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import clothes from "@/assets/icons/clothes.svg";
import clean from "@/assets/icons/clean.svg";
import teddy from "@/assets/icons/teddy.svg";
import jump from "@/assets/icons/jump.svg";
import { SectionContainer } from "@/shared/components/SectionContainer";

const steps = [
  {
    number: "١",
    title: "نختارها ونستلمها",
    description: "نفحص كل قطعة بعناية",
    image: clothes,
    Icon: Shirt,
  },
  {
    number: "٢",
    title: "نعتني بها",
    description: "تنظيف وعناية وتعقيم",
    image: clean,
    Icon: ShieldCheck,
  },
  {
    number: "٣",
    title: "نغلّفها",
    description: "تغليف مرتّب يحافظ عليها",
    image: teddy,
    Icon: PackageCheck,
  },
  {
    number: "٤",
    title: "نوصّلها ونبدّلها",
    description: "مقاس بيكبر مع طفلك",
    image: jump,
    Icon: Truck,
  },
];

const start = [875, 30];
const segments = [
  [
    [780, 30],
    [750, 15],
    [625, 50],
  ],
  [
    [500, 88],
    [480, 113],
    [375, 90],
  ],
  [
    [270, 57],
    [220, 30],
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
  const stepIcons = useRef([]);
  const [mobileStops, setMobileStops] = useState([]);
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

  useLayoutEffect(() => {
    const icons = stepIcons.current;
    const updateStops = () => {
      setMobileStops(
        icons.map((icon) => {
          const step = icon.parentElement;
          return {
            x: step.offsetLeft + icon.offsetLeft + icon.offsetWidth / 2,
            y: step.offsetTop + icon.offsetTop + icon.offsetHeight,
          };
        }),
      );
    };

    updateStops();
    const observer = new ResizeObserver(updateStops);
    icons.forEach((icon) => observer.observe(icon.parentElement));
    return () => observer.disconnect();
  }, []);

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
        className="relative isolate -mt-2 flex flex-1 items-center scroll-mt-20 lg:-mt-5 lg:scroll-mt-28"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-2 bottom-0 -z-10 flex flex-col text-loopie-blue-100/45 lg:top-5"
        >
          <svg
            viewBox="0 0 1200 48"
            preserveAspectRatio="none"
            className="block h-6 w-full shrink-0 fill-current lg:h-10"
          >
            <path d="M0 0H540C642 0 679 34 803 25S1065 0 1200 19V48H0Z" />
          </svg>
          <div className="flex-1 bg-current" />
        </div>
        <SectionContainer as="div" className="relative py-5">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-5 hidden text-loopie-blue-600/65 max-sm:block"
          >
            <ArrowDownLeft className="absolute top-1/4 left-1/4 size-5 -translate-x-1/2" />
            <ArrowDownRight className="absolute bottom-1/4 left-1/4 size-5 -translate-x-1/2" />
            <ArrowUpRight className="absolute right-1/4 bottom-1/4 size-5 translate-x-1/2" />
            <ArrowUpLeft className="absolute top-1/4 right-1/4 size-5 translate-x-1/2" />
          </div>
          <ol className="relative grid grid-cols-2 gap-y-5 text-center max-sm:grid-cols-4 max-sm:gap-y-1 lg:grid-cols-4 lg:pb-14">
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
                  loading={activeStep === 0 ? "eager" : "lazy"}
                  fetchPriority={activeStep === 0 ? "high" : "auto"}
                  src={steps[activeStep].image}
                  alt=""
                  className="relative size-full object-contain"
                />
              </motion.div>
            </div>
            {mobileStops[activeStep] && (
              <motion.div
                aria-hidden="true"
                className="pointer-events-none absolute top-0 left-0 z-10 lg:hidden"
                initial={false}
                animate={mobileStops[activeStep]}
                transition={{
                  duration: reduceMotion ? 0 : transitionDuration,
                  ease: [0.45, 0, 0.2, 1],
                }}
              >
                <div className="absolute bottom-2 grid size-[76px] -translate-x-1/2 place-items-center max-sm:bottom-0 max-sm:size-16">
                  <span className="absolute -bottom-0.5 h-2 w-3/5 rounded-full bg-loopie-pink-300/50 blur-[3px]" />
                  {steps.map(({ number, image }, index) => (
                    <img
                      loading={index === 0 ? "eager" : "lazy"}
                      fetchPriority={index === 0 ? "high" : "auto"}
                      key={number}
                      src={image}
                      alt=""
                      className={`absolute inset-0 size-full object-contain ${activeStep === index ? "opacity-100" : "opacity-0"}`}
                    />
                  ))}
                </div>
              </motion.div>
            )}
            {steps.map(({ number, title, description, Icon }, index) => {
              const active = activeStep === index;
              return (
                <li
                  key={number}
                  aria-current={active ? "step" : undefined}
                  className="relative flex flex-col items-center px-1 max-sm:col-span-2 max-sm:first-of-type:col-start-2 max-sm:first-of-type:row-start-1 max-sm:nth-of-type-2:col-start-3 max-sm:nth-of-type-2:row-start-2 max-sm:nth-of-type-3:col-start-2 max-sm:nth-of-type-3:row-start-3 max-sm:last-of-type:col-start-1 max-sm:last-of-type:row-start-2 lg:nth-of-type-2:translate-y-5 lg:nth-of-type-3:translate-y-15 lg:nth-of-type-4:translate-y-[15px]"
                >
                  <div
                    ref={(icon) => {
                      stepIcons.current[index] = icon;
                    }}
                    className="relative mb-2 grid h-[76px] w-full place-items-center max-sm:h-16"
                  >
                    {!active && (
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
                  <p className="mt-1 text-sm text-muted-foreground lg:sr-only">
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
