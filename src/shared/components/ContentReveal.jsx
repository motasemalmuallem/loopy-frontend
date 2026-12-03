import { motion, useReducedMotion } from "motion/react";

const entrance = { opacity: 0.86, y: 12 };
const sideEntrances = {
  left: { opacity: 0.72, x: -24 },
  right: { opacity: 0.72, x: 24 },
};
const resting = { opacity: 1, x: 0, y: 0 };
const viewport = { once: true, amount: "some" };

export function ContentReveal({
  children,
  className,
  immediate = false,
  delay = 0,
  duration = 0.38,
  from,
}) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial={reduceMotion ? false : (sideEntrances[from] ?? entrance)}
      animate={immediate ? resting : undefined}
      whileInView={immediate ? undefined : resting}
      viewport={viewport}
      transition={{
        duration: reduceMotion ? 0 : duration,
        delay: reduceMotion ? 0 : delay,
        ease: "easeOut",
      }}
    >
      {children}
    </motion.div>
  );
}
