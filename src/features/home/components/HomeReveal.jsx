import { motion, useReducedMotion } from "motion/react";

const entrance = { opacity: 0.86, y: 12 };
const resting = { opacity: 1, y: 0 };
const viewport = { once: true, amount: "some" };

export function HomeReveal({
  children,
  className,
  immediate = false,
  delay = 0,
}) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial={reduceMotion ? false : entrance}
      animate={immediate ? resting : undefined}
      whileInView={immediate ? undefined : resting}
      viewport={viewport}
      transition={{
        duration: reduceMotion ? 0 : 0.38,
        delay: reduceMotion ? 0 : delay,
        ease: "easeOut",
      }}
    >
      {children}
    </motion.div>
  );
}
