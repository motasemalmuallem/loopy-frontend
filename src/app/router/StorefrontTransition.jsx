import { useLayoutEffect } from "react";
import { Outlet, useLocation } from "react-router";
import { useAnimate, useReducedMotion } from "motion/react";

export default function StorefrontTransition() {
  const { pathname } = useLocation();
  const reduceMotion = useReducedMotion();
  const [scope, animate] = useAnimate();

  useLayoutEffect(() => {
    const content = scope.current?.querySelector("main");
    if (reduceMotion || !content) return;

    const transition = animate(
      content,
      { opacity: [0.8, 1] },
      {
        duration: 0.3,
        ease: "easeOut",
      },
    );
    return () => transition.cancel();
  }, [animate, pathname, reduceMotion, scope]);

  return (
    <div ref={scope}>
      <Outlet />
    </div>
  );
}
