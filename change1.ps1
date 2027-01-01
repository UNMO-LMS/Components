# change6.ps1 - SnowPricingCard folder banata hai
# Usage: .\change6.ps1          (folder + files)
#        .\change6.ps1 -Run     (npm install aur preview bhi)
param([switch]$Run, [switch]$Force)

if (-not $PSScriptRoot) { Write-Host "ERROR: Script ko file ke tor par run karein." -ForegroundColor Red; exit 1 }
$dir = Join-Path $PSScriptRoot "SnowPricingCard"
if ((Test-Path (Join-Path $dir "SnowPricingCard.tsx")) -and -not $Force) {
    Write-Host "SnowPricingCard pehle se hai. Overwrite ke liye -Force lagayein." -ForegroundColor Yellow
    exit 1
}
New-Item -ItemType Directory -Path $dir -Force | Out-Null
$utf8 = New-Object System.Text.UTF8Encoding($false)
function Save($name, $text) { [IO.File]::WriteAllText((Join-Path $dir $name), $text, $utf8) }

Save "SnowPricingCard.tsx" @'
"use client";

import * as React from "react";
import NumberFlow from "@number-flow/react";

type SnowPricingCardProps = {
  plan?: string;
  monthlyPrice?: number;
  yearlyPrice?: number;
  features?: string[];
};

// Fixed pseudo-random positions, so server and browser render the same snow
const flakes = Array.from({ length: 70 }, (_, i) => ({
  left: (i * 37.7) % 100,
  size: 3 + ((i * 7) % 6),
  time: 6 + ((i * 13) % 9),
  delay: -((i * 1.7) % 14),
  drift: ((i * 29) % 60) - 30,
  star: i % 7 === 0,
}));

const css = `
@keyframes snow-fall {
  from { transform: translate3d(0, -5vh, 0) rotate(0deg); }
  to { transform: translate3d(var(--drift), 105vh, 0) rotate(360deg); }
}
.snow-flake { animation: snow-fall linear infinite; }
@media (prefers-reduced-motion: reduce) { .snow-flake { display: none; } }
`;

function Snow({ from, to, className }: { from: number; to: number; className: string }) {
  return (
    <div aria-hidden className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      {flakes.slice(from, to).map((f, i) => (
        <span
          key={i}
          className="snow-flake absolute top-0 text-sky-300 dark:text-white"
          style={{ left: `${f.left}%`, animationDuration: `${f.time}s`, animationDelay: `${f.delay}s`, "--drift": `${f.drift}px` } as React.CSSProperties}
        >
          {f.star ? (
            <span style={{ fontSize: f.size * 2.5 }}>{"\u2744"}</span>
          ) : (
            <span className="block rounded-full bg-current shadow-[0_0_6px_currentColor]" style={{ width: f.size, height: f.size }} />
          )}
        </span>
      ))}
    </div>
  );
}

export default function SnowPricingCard({
  plan = "Snow",
  monthlyPrice = 19,
  yearlyPrice = 15,
  features = ["Unlimited projects", "Priority support", "Custom domain"],
}: SnowPricingCardProps) {
  const [yearly, setYearly] = React.useState(false);

  return (
    <div className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-linear-to-b from-sky-200 to-white p-6 dark:from-[#07142e] dark:to-[#1b3a66]">
      <style>{css}</style>
      <Snow from={0} to={58} className="" />

      {/* snow hills on the ground */}
      <svg aria-hidden viewBox="0 0 1200 200" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-32 w-full">
        <path d="M0 110 C200 40 380 150 620 100 S1000 30 1200 90 V200 H0Z" className="fill-sky-100 dark:fill-sky-200/60" />
        <path d="M0 160 C260 90 470 190 760 140 S1060 120 1200 150 V200 H0Z" className="fill-white dark:fill-slate-100" />
      </svg>

      <div className="relative w-full max-w-xs">
        <div className="rounded-3xl border border-white bg-white/70 px-7 pt-14 pb-8 text-center text-slate-900 shadow-2xl shadow-sky-900/20 backdrop-blur-md dark:border-white/30 dark:bg-white/10 dark:text-white">
          <p className="text-xl font-bold">{plan} Plan</p>

          <div className="mt-4 flex h-18 items-baseline justify-center gap-1">
            <NumberFlow className="text-6xl font-extrabold tabular-nums" value={yearly ? yearlyPrice : monthlyPrice} format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }} locales="en-US" />
            <span className="text-slate-600 dark:text-sky-100">/month</span>
          </div>

          <div className="mx-auto mt-5 flex w-fit items-center gap-3 text-sm font-semibold">
            <span>Monthly</span>
            <button
              type="button"
              role="switch"
              aria-checked={yearly}
              aria-label="Yearly billing"
              onClick={() => setYearly(!yearly)}
              className={`h-8 w-14 cursor-pointer rounded-full p-1 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 ${yearly ? "bg-sky-600" : "bg-slate-400"}`}
            >
              <span className={`block size-6 rounded-full bg-white shadow transition-transform duration-300 ${yearly ? "translate-x-6" : ""}`} />
            </button>
            <span>Yearly</span>
          </div>

          <ul className="mt-7 space-y-3 border-t border-sky-900/10 pt-6 text-sm dark:border-white/20">
            {features.map((feature) => (
              <li key={feature} className="flex items-center justify-center gap-2">
                <span aria-hidden className="text-sky-600 dark:text-sky-200">{"\u2744"}</span>
                {feature}
              </li>
            ))}
          </ul>
        </div>

        {/* snow piled on the card, with icicles */}
        <svg aria-hidden viewBox="0 0 320 90" className="pointer-events-none absolute -top-5 -left-1 w-[calc(100%+0.5rem)] drop-shadow-md">
          <path fill="#fff" d="M4 40 C2 18 30 8 58 16 C80 0 125 2 150 14 C180 0 228 4 248 16 C280 6 320 18 316 40 C312 52 296 46 290 44 L284 72 L278 45 C262 40 250 54 232 46 L224 62 L217 45 C196 38 180 55 158 46 L150 86 L141 47 C122 40 108 52 92 45 L85 64 L77 45 C60 38 48 52 36 45 L30 70 L23 44 C14 48 6 48 4 40Z" />
        </svg>
      </div>

      <Snow from={58} to={70} className="z-10" />
    </div>
  );
}
'@

Save "main.tsx" @'
import { createRoot } from "react-dom/client";
import SnowPricingCard from "./SnowPricingCard";
import "./index.css";

createRoot(document.getElementById("root")!).render(<SnowPricingCard />);
'@

Save "index.css" @'
@import "tailwindcss";
@custom-variant dark (&:where(.dark, .dark *));
'@

Save "index.html" @'
<!DOCTYPE html>
<html lang="en" class="dark">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Snow Pricing Card preview</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/main.tsx"></script>
  </body>
</html>
'@

Save "vite.config.js" @'
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({ plugins: [react(), tailwindcss()] });
'@

Save "package.json" @'
{
  "name": "snow-pricing-card-preview",
  "private": true,
  "type": "module",
  "scripts": { "dev": "vite", "build": "vite build" },
  "dependencies": {
    "@number-flow/react": "0.6.2",
    "react": "19.3.1",
    "react-dom": "19.3.1"
  },
  "devDependencies": {
    "@tailwindcss/vite": "4.3.5",
    "@types/react": "^19",
    "@types/react-dom": "^19",
    "@vitejs/plugin-react": "6.4.0",
    "tailwindcss": "4.3.5",
    "typescript": "~5.9",
    "vite": "8.4.6"
  }
}
'@

Write-Host "SnowPricingCard ban gaya." -ForegroundColor Green
if ($Run) {
    Set-Location -LiteralPath $dir
    npm install
    if ($LASTEXITCODE -eq 0) { npm run dev }
}