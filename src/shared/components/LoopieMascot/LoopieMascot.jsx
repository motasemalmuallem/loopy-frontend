import { useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import hands from "./assets/peek-hands.svg?raw";
import rig from "./assets/loopie-rig.svg?raw";
import "./mascot.css";

const poses = new Set([
  "jump",
  "peek",
  "sing",
  "wave",
  "left-peek",
  "loading",
  "globe",
  "heart",
  "run-jump",
]);
const speed = 1.5;
const runPhases = [
  ["wave", 1100],
  ["turn", 350],
  ["run", 1200],
  ["crouch", 500],
  ["jump", 900],
  ["celebrate", null],
];

function MascotRig({ state }) {
  return (
    <div
      aria-hidden="true"
      className={`loopie-mascot ${state}`}
      dangerouslySetInnerHTML={{ __html: rig }}
    />
  );
}

function RunJump() {
  const reducedMotion = useReducedMotion();
  const [phaseIndex, setPhaseIndex] = useState(0);
  const [phase, duration] = runPhases[phaseIndex];

  useEffect(() => {
    if (reducedMotion || duration === null) return;
    const timer = window.setTimeout(
      () => setPhaseIndex(phaseIndex + 1),
      duration / speed,
    );
    return () => window.clearTimeout(timer);
  }, [duration, phaseIndex, reducedMotion]);

  if (reducedMotion) return <MascotRig state="" />;

  const moverClass = { jump: "mover-jump", celebrate: "mover-on-box" }[phase];

  return (
    <div className="loopie-run-stage">
      <div className="loopie-run-ground" />
      <div className="loopie-target-box rounded-surface border border-primary/25 bg-loopie-gold-100" />
      <div className="loopie-run-actor">
        <div className={`loopie-run-mover ${moverClass ?? ""}`}>
          <MascotRig state={`state-run-jump rj-${phase}`} />
        </div>
      </div>
    </div>
  );
}

export function LoopieMascot({ pose = "wave", className = "" }) {
  const state = poses.has(pose) ? pose : "wave";
  return (
    <div
      aria-hidden="true"
      className={`loopie-motion ${className}`}
      style={{ "--speed-mult": speed }}
    >
      {state === "run-jump" ? (
        <RunJump />
      ) : state === "peek" ? (
        <div className="loopie-peek-stage overflow-hidden">
          <div className="loopie-peek-actor">
            <MascotRig state="state-peek" />
          </div>
          <div className="loopie-peek-cover relative z-10 h-24 w-full rounded-2xl bg-loopie-soft-blue" />
          <div dangerouslySetInnerHTML={{ __html: hands }} />
        </div>
      ) : (
        <MascotRig state={`state-${state}`} />
      )}
    </div>
  );
}
