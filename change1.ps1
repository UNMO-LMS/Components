# change4.ps1 - Bubble Pricing Card: melting blob design
# Usage: .\change4.ps1          (sirf changes apply)
#        .\change4.ps1 -Push    (apply + commit + GitHub push)
param([switch]$Push)

$dir = Join-Path $PSScriptRoot "BubblePricingCard"
if (-not (Test-Path (Join-Path $dir "BubblePricingCard.tsx"))) {
    Write-Host "ERROR: Script ko Components folder mein rakhein." -ForegroundColor Red
    exit 1
}

$card = @'
"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import NumberFlow from "@number-flow/react";
import { Liquid } from "liquid-gooey";

type BubblePricingCardProps = {
  plan?: string;
  monthlyPrice?: number;
  yearlyPrice?: number;
  features?: string[];
};

// Irregular outlines the card and blobs melt between
const cardShapes = [
  "72px 44px 64px 52px / 52px 76px 48px 68px",
  "48px 80px 50px 70px / 74px 50px 66px 46px",
  "72px 44px 64px 52px / 52px 76px 48px 68px",
];
const blobShapes = [
  "62% 38% 46% 54% / 60% 44% 56% 40%",
  "40% 60% 58% 42% / 44% 62% 38% 56%",
  "62% 38% 46% 54% / 60% 44% 56% 40%",
];

const blobs = [
  { pos: "top-2 left-2 h-36 w-40", colors: "from-yellow-300 via-orange-500 to-pink-600", time: 9 },
  { pos: "top-16 right-0 h-28 w-28", colors: "from-cyan-300 via-sky-500 to-indigo-600", time: 7 },
  { pos: "bottom-28 left-0 h-28 w-24", colors: "from-lime-300 via-emerald-400 to-cyan-600", time: 8 },
  { pos: "bottom-4 right-3 h-40 w-36", colors: "from-pink-400 via-fuchsia-500 to-violet-700", time: 10 },
];

const drips = [
  { x: 46, w: 24, h: 48, time: 4.2 },
  { x: 100, w: 18, h: 30, time: 3.4 },
  { x: 160, w: 30, h: 62, time: 5 },
  { x: 222, w: 18, h: 36, time: 3.8 },
  { x: 268, w: 22, h: 52, time: 4.6 },
];

// Two droplets that merge into one and split apart again
function GooeyDrops({ className, color }: { className: string; color: string }) {
  const [apart, setApart] = React.useState(false);
  React.useEffect(() => {
    const timer = setInterval(() => setApart((v) => !v), 2600);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className={`absolute isolate size-20 ${className}`}>
      <Liquid blur={6} contrast={18} fill={color} style={{ width: 80, height: 80 }}>
        <Liquid.Item x={0} y={0} transition="bouncy" radius={18} style={{ position: "absolute", left: 22, top: 4 }}>
          <div style={{ width: 36, height: 36 }} />
        </Liquid.Item>
        <Liquid.Item x={0} y={apart ? 40 : 4} transition="bouncy" radius={10} style={{ position: "absolute", left: 30, top: 14 }}>
          <div style={{ width: 20, height: 20 }} />
        </Liquid.Item>
      </Liquid>
    </div>
  );
}

// Paint dripping from the card's bottom edge; the SVG filter makes it gooey
function Drips({ still }: { still: boolean }) {
  const filterId = `goo-${React.useId().replace(/[^a-zA-Z0-9]/g, "")}`;

  return (
    <svg aria-hidden viewBox="0 0 320 130" className="pointer-events-none absolute inset-x-8 top-full -mt-4 block overflow-visible">
      <filter id={filterId} x="-20%" y="-40%" width="140%" height="200%" colorInterpolationFilters="sRGB">
        <feGaussianBlur stdDeviation="6" />
        <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -10" />
      </filter>
      <g filter={`url(#${filterId})`} fill="#3b1fc9">
        <rect x="16" y="-12" width="288" height="32" rx="16" />
        {drips.map((d) => (
          <React.Fragment key={d.x}>
            <motion.rect
              x={d.x - d.w / 2}
              y={0}
              width={d.w}
              rx={d.w / 2}
              initial={{ height: d.h }}
              animate={still ? undefined : { height: [d.h * 0.6, d.h * 1.25, d.h * 0.6] }}
              transition={{ duration: d.time, repeat: Infinity, ease: "easeInOut" }}
            />
            {!still && (
              <motion.circle
                cx={d.x}
                r={d.w / 3}
                initial={{ cy: d.h, opacity: 0 }}
                animate={{ cy: [d.h * 0.7, d.h + 55], opacity: [1, 1, 0] }}
                transition={{ duration: d.time / 2, delay: d.time / 2, repeat: Infinity, repeatDelay: d.time / 2, ease: "easeIn" }}
              />
            )}
          </React.Fragment>
        ))}
      </g>
    </svg>
  );
}

export default function BubblePricingCard({
  plan = "Bubble",
  monthlyPrice = 19,
  yearlyPrice = 15,
  features = ["Unlimited projects", "Priority support", "Custom domain"],
}: BubblePricingCardProps) {
  const [yearly, setYearly] = React.useState(false);
  const still = !!useReducedMotion();

  return (
    <div className="relative w-full max-w-xl px-8 pt-16 pb-36 sm:px-24">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        {blobs.map((b) => (
          <motion.div
            key={b.pos}
            className={`absolute bg-linear-to-br shadow-[inset_-10px_-12px_24px_rgba(0,0,0,.25),inset_10px_10px_18px_rgba(255,255,255,.45)] ${b.pos} ${b.colors}`}
            initial={{ borderRadius: blobShapes[0] }}
            animate={still ? undefined : { borderRadius: blobShapes, y: [0, -16, 0], rotate: [0, 14, 0] }}
            transition={{ duration: b.time, repeat: Infinity, ease: "easeInOut" }}
          />
        ))}
        {!still && (
          <>
            <GooeyDrops className="top-1/3 left-1" color="#ffd60a" />
            <GooeyDrops className="top-1/2 right-1" color="#22d3ee" />
          </>
        )}
      </div>

      <div className="relative">
        {/* loose outline that drifts around the liquid */}
        <motion.div
          aria-hidden
          className="pointer-events-none absolute -inset-3 border border-white/60"
          initial={{ borderRadius: cardShapes[1] }}
          animate={still ? undefined : { borderRadius: [cardShapes[1], cardShapes[0], cardShapes[1]], rotate: [-2, 2, -2] }}
          transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
        />
        <Drips still={still} />
        <motion.div
          className="relative bg-linear-to-b from-[#e11d74] via-[#9b1fd6] to-[#3b1fc9] px-7 py-9 text-center text-white"
          initial={{ borderRadius: cardShapes[0] }}
          animate={still ? undefined : { borderRadius: cardShapes }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        >
          <span aria-hidden className="absolute top-5 left-8 h-8 w-16 rounded-tl-[2rem] border-t-4 border-l-4 border-white/70" />
          <p className="text-xl font-bold">{plan} Plan</p>

          <div className="mt-4 flex h-18 items-baseline justify-center gap-1">
            <NumberFlow className="text-6xl font-extrabold tabular-nums" value={yearly ? yearlyPrice : monthlyPrice} format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }} locales="en-US" />
            <span className="text-white/85">/month</span>
          </div>

          <div className="mx-auto mt-5 flex w-fit items-center gap-3 rounded-full bg-black/25 px-5 py-2.5 text-sm font-semibold">
            <span>Monthly</span>
            <button
              type="button"
              role="switch"
              aria-checked={yearly}
              aria-label="Yearly billing"
              onClick={() => setYearly(!yearly)}
              className={`flex h-8 w-14 cursor-pointer rounded-full p-1 transition-colors duration-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${yearly ? "justify-end bg-cyan-400" : "justify-start bg-white/30"}`}
            >
              <motion.span layout className="size-6 rounded-full bg-yellow-300 shadow" transition={{ type: "spring", stiffness: 300, damping: 18 }} />
            </button>
            <span>Yearly</span>
          </div>

          <ul className="mt-7 space-y-3 text-sm font-medium">
            {features.map((feature) => (
              <li key={feature} className="flex items-center justify-center gap-2">
                <span aria-hidden className="size-2.5 rounded-[60%_40%_55%_45%] bg-yellow-300" />
                {feature}
              </li>
            ))}
          </ul>
        </motion.div>
      </div>
    </div>
  );
}
'@

$main = @'
import { createRoot } from "react-dom/client";
import BubblePricingCard from "./BubblePricingCard";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <main className="flex min-h-screen items-center justify-center overflow-x-hidden bg-[#12082e] p-4">
    <BubblePricingCard />
  </main>
);
'@

# Purani files ka backup TEMP mein
$backup = Join-Path $env:TEMP ("bubble-backup-" + (Get-Date -Format "yyyyMMdd-HHmmss"))
New-Item -ItemType Directory -Path $backup | Out-Null
Copy-Item (Join-Path $dir "BubblePricingCard.tsx"), (Join-Path $dir "main.tsx") -Destination $backup

$utf8 = New-Object System.Text.UTF8Encoding($false)
[IO.File]::WriteAllText((Join-Path $dir "BubblePricingCard.tsx"), $card, $utf8)
[IO.File]::WriteAllText((Join-Path $dir "main.tsx"), $main, $utf8)
Write-Host "Changes apply ho gaye. Backup: $backup" -ForegroundColor Green

if ($Push) {
    Set-Location -LiteralPath $PSScriptRoot
    git add -- BubblePricingCard/BubblePricingCard.tsx BubblePricingCard/main.tsx change4.ps1
    git commit -m "Bubble card: melting blob design"
    git push
    if ($LASTEXITCODE -ne 0) { Write-Host "Push fail ho gaya, upar error dekhein." -ForegroundColor Red; exit 1 }
}

Write-Host "Run: cd BubblePricingCard; npm install; npm run dev"