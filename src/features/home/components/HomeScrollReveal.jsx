import { motion, useReducedMotion } from "motion/react";

const entrances = {
  left: { x: -16 },
  right: { x: 16 },
  rise: { y: 16 },
  zoom: { scale: 0.98 },
  lift: { y: 12, scale: 0.99 },
};

export function HomeScrollReveal({ children, entrance }) {
  const reduceMotion = useReducedMotion();

  if (reduceMotion) return <div>{children}</div>;

  return (
    <motion.div
      initial={{ opacity: 0.9, ...entrances[entrance] }}
      whileInView={{ opacity: 1, x: 0, y: 0, scale: 1 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: 0.25, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}
