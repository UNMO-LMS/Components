"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import NumberFlow from "@number-flow/react";
import { Liquid } from "liquid-gooey";
import Tilt from "react-parallax-tilt";
import { LiquidGlass } from "@creativoma/liquid-glass";
import Particles, { ParticlesProvider } from "@tsparticles/react";
import type { Engine, ISourceOptions } from "@tsparticles/engine";
import { loadSlim } from "@tsparticles/slim";

type BubblePricingCardProps = {
  plan?: string;
  monthlyPrice?: number;
  yearlyPrice?: number;
  features?: string[];
};

// Bubbles sit in the margin around the card: x and y are percentages of the whole stage
const bubbles = [
  { x: 1, y: 6, size: 74 },
  { x: 13, y: 30, size: 30 },
  { x: 3, y: 52, size: 52 },
  { x: 9, y: 76, size: 84 },
  { x: 24, y: 5, size: 38 },
  { x: 46, y: 6, size: 22 },
  { x: 68, y: 4, size: 46 },
  { x: 84, y: 10, size: 66 },
  { x: 81, y: 38, size: 28 },
  { x: 86, y: 55, size: 58 },
  { x: 79, y: 80, size: 78 },
  { x: 60, y: 91, size: 32 },
  { x: 32, y: 90, size: 44 },
];

// Drops fall only in the side strips, so they never cross the card
const drops = [3, 7, 12, 16, 84, 88, 93, 97];

const dropShape = "absolute h-3.5 w-2.5 rounded-[50%_50%_50%_50%/65%_65%_35%_35%] bg-linear-to-b from-sky-200 to-sky-500";

// Must stay outside the component: the provider needs a stable function
async function initParticles(engine: Engine) {
  await loadSlim(engine);
}

// Tiny rising bubbles. The card is drawn above them, so they only show around it
const fizz: ISourceOptions = {
  fullScreen: { enable: false },
  background: { color: "transparent" },
  detectRetina: true,
  fpsLimit: 60,
  particles: {
    number: { value: 45 },
    shape: { type: "circle" },
    paint: { fill: { enable: true, color: { value: "#7dd3fc" }, opacity: 0.2 }, stroke: { width: 1, color: { value: "#38bdf8" }, opacity: 0.7 } },
    size: { value: { min: 2, max: 8 } },
    move: { enable: true, direction: "top", speed: { min: 0.3, max: 1.2 }, random: true, outModes: { default: "out" } },
  },
};

// Two droplets that merge into one and split apart again
function GooeyDrops({ className, delay }: { className: string; delay: number }) {
  const [apart, setApart] = React.useState(false);
  React.useEffect(() => {
    let timer: ReturnType<typeof setInterval>;
    const start = setTimeout(() => {
      setApart(true);
      timer = setInterval(() => setApart((v) => !v), 3000);
    }, delay);
    return () => {
      clearTimeout(start);
      clearInterval(timer);
    };
  }, [delay]);

  return (
    <div className={`absolute isolate size-20 ${className}`}>
      <Liquid blur={6} contrast={18} fill="#38bdf8" style={{ width: 80, height: 80 }}>
        {/* The library draws each item at its wrapper size, so the child must give it a size */}
        <Liquid.Item x={0} y={0} transition="bouncy" radius={16} style={{ position: "absolute", left: 24, top: 8 }}>
          <div style={{ width: 32, height: 32 }} />
        </Liquid.Item>
        <Liquid.Item x={0} y={apart ? 38 : 4} transition="bouncy" radius={10} style={{ position: "absolute", left: 30, top: 14 }}>
          <div style={{ width: 20, height: 20 }} />
        </Liquid.Item>
      </Liquid>
    </div>
  );
}

export default function BubblePricingCard({
  plan = "Bubble",
  monthlyPrice = 19,
  yearlyPrice = 15,
  features = ["Unlimited projects", "Priority support", "Custom domain"],
}: BubblePricingCardProps) {
  const [yearly, setYearly] = React.useState(false);
  const reduced = useReducedMotion();
  const particlesId = `bubbles-${React.useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const price = yearly ? yearlyPrice : monthlyPrice;

  return (
    <div className="relative w-full max-w-xl overflow-hidden px-16 py-24 sm:px-28">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        {!reduced && (
          <ParticlesProvider init={initParticles}>
            <Particles id={particlesId} options={fizz} className="absolute inset-0" />
          </ParticlesProvider>
        )}
        {!reduced && (
          <>
            <GooeyDrops className="top-[18%] left-[2%]" delay={500} />
            <GooeyDrops className="top-[62%] right-[1%]" delay={2000} />
          </>
        )}
        {bubbles.map((b, i) => (
          <motion.div
            key={i}
            className="absolute rounded-full border border-sky-400/50 bg-[radial-gradient(circle_at_30%_28%,rgba(255,255,255,.95)_0_6%,rgba(186,230,253,.35)_20%,rgba(129,140,248,.12)_60%,rgba(232,121,249,.4))] shadow-[inset_0_0_14px_rgba(125,211,252,.55)]"
            style={{ left: `${b.x}%`, top: `${b.y}%`, width: b.size, height: b.size }}
            animate={reduced ? undefined : { y: [0, -14, 0], x: [0, i % 2 ? 6 : -6, 0], scale: [1, 1.06, 1] }}
            transition={{ duration: 6 + (i % 5), delay: i * 0.3, repeat: Infinity, ease: "easeInOut" }}
          >
            {/* a drop that slides down inside the bubble */}
            {!reduced && b.size > 40 && (
              <motion.span
                className={`${dropShape} left-1/2 -ml-1`}
                animate={{ top: ["12%", "68%"], opacity: [0, 1, 0], scale: [0.5, 0.9, 0.7] }}
                transition={{ duration: 2.8, delay: i * 0.45, repeat: Infinity, repeatDelay: 1, ease: "easeIn" }}
              />
            )}
          </motion.div>
        ))}
        {!reduced &&
          drops.map((left, i) => (
            <motion.span
              key={left}
              className={dropShape}
              style={{ left: `${left}%` }}
              initial={{ top: "-5%", opacity: 0 }}
              animate={{ top: ["-5%", "105%"], opacity: [0, 1, 1, 0] }}
              transition={{ duration: 3.6 + (i % 3), delay: (i * 0.7) % 3.5, repeat: Infinity, ease: "easeIn" }}
            />
          ))}
      </div>

      <Tilt tiltEnable={!reduced} tiltMaxAngleX={6} tiltMaxAngleY={6} glareEnable={!reduced} glareMaxOpacity={0.25} glareColor="#7dd3fc" glarePosition="all" glareBorderRadius="2rem" transitionSpeed={1800} className="relative">
      <motion.div
        className="relative rounded-[2rem] border border-sky-300/50 bg-white p-7 text-center text-zinc-900 shadow-2xl shadow-sky-500/20 dark:border-sky-400/20 dark:bg-zinc-950 dark:text-zinc-50"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.2, ease: "easeOut" }}
      >
        <p className="text-lg font-semibold text-sky-600 dark:text-sky-400">{plan} Plan</p>

        <div className="mt-4 flex h-18 items-baseline justify-center gap-1">
          <NumberFlow className="text-6xl font-extrabold tabular-nums" value={price} format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }} locales="en-US" transformTiming={{ duration: 900, easing: "ease-out" }} />
          <span className="text-zinc-500 dark:text-zinc-400">/month</span>
        </div>

        <LiquidGlass className="mx-auto mt-6 w-fit rounded-full border border-sky-300/40" tintColor="rgba(56, 189, 248, .14)" backdropBlur={6}>
        <label className="flex cursor-pointer items-center justify-center gap-3 px-5 py-2.5 text-sm font-medium">
          <span>Monthly</span>
          <button
            type="button"
            role="switch"
            aria-checked={yearly}
            aria-label="Yearly billing"
            onClick={() => setYearly(!yearly)}
            className={`flex h-8 w-14 cursor-pointer rounded-full p-1 transition-colors duration-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 ${yearly ? "justify-end bg-sky-500" : "justify-start bg-zinc-300 dark:bg-zinc-700"}`}
          >
            <motion.span layout className="size-6 rounded-full bg-[radial-gradient(circle_at_32%_30%,#fff_35%,#bae6fd)] shadow" transition={{ type: "spring", stiffness: 300, damping: 20 }} />
          </button>
          <span>Yearly</span>
        </label>
        </LiquidGlass>

        <ul className="mt-7 space-y-3 border-t border-zinc-200 pt-6 text-sm dark:border-zinc-800">
          {features.map((feature) => (
            <li key={feature} className="flex items-center justify-center gap-2">
              <span aria-hidden className="size-2 rounded-full bg-sky-400" />
              {feature}
            </li>
          ))}
        </ul>
      </motion.div>
      </Tilt>
    </div>
  );
}
