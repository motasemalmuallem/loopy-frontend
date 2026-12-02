import { useRef } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";

const entrances = {
  left: { x: -56, y: 0, scale: 1 },
  right: { x: 56, y: 0, scale: 1 },
  rise: { x: 0, y: 42, scale: 1 },
  zoom: { x: 0, y: 0, scale: 0.94 },
  lift: { x: 0, y: 34, scale: 0.96 },
};

export function HomeScrollReveal({ children, entrance }) {
  const section = useRef(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: section,
    offset: ["start 96%", "start 42%"],
  });
  const progress = useSpring(scrollYProgress, { stiffness: 85, damping: 20 });
  const start = entrances[entrance];
  const opacity = useTransform(progress, [0, 1], [0.58, 1]);
  const x = useTransform(progress, [0, 1], [start.x, 0]);
  const y = useTransform(progress, [0, 1], [start.y, 0]);
  const scale = useTransform(progress, [0, 1], [start.scale, 1]);

  return (
    <div ref={section}>
      <motion.div style={reduceMotion ? undefined : { opacity, x, y, scale }}>
        {children}
      </motion.div>
    </div>
  );
}
