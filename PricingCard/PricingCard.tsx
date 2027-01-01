"use client";

import * as React from "react";
import NumberFlow from "@number-flow/react";
import { MeshGradient } from "@paper-design/shaders-react";
import { ArrowRightIcon, ChartColumnIcon, CheckIcon, ChevronDownIcon, GlobeIcon, HeadphonesIcon, MoonIcon, SparklesIcon, StarIcon, SunIcon, WindIcon, XIcon, ZapIcon } from "@animateicons/react/lucide";
import { AlignCenter, AlignLeft, AlignRight } from "lucide-react";
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from "motion/react";
import { Checkbox, Dialog, Select, Slider, Switch, ToggleGroup, Tooltip } from "radix-ui";

type Currency = "USD" | "EUR" | "PKR";

type PricingCardProps = {
  plan?: string;
  monthlyPrice?: number;
  yearlyPrice?: number;
  onSelect?: (order: { yearly: boolean; total: number; currency: Currency; addons: string[] }) => void;
};

// Demo exchange rates: replace with real ones before using in a product
const rates: Record<Currency, number> = { USD: 1, EUR: 0.92, PKR: 280 };
const addonList = [
  { id: "support", label: "24/7 support", price: 5, Icon: HeadphonesIcon, tip: "Chat and email help, any time" },
  { id: "analytics", label: "Advanced analytics", price: 8, Icon: ChartColumnIcon, tip: "Usage charts and exports" },
  { id: "domain", label: "Custom domain", price: 3, Icon: GlobeIcon, tip: "Use your own web address" },
];
const taglines = ["Ship faster.", "Scale without limits.", "Built for developers."];
const chips = ["SSL included", "Cancel anytime", "Free updates"];
const MIN = 300;
const MAX = 860;
const ease = [0.22, 1, 0.36, 1] as const;
const ring = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400";
const cta = `flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-linear-to-r from-indigo-600 to-fuchsia-600 p-3 font-semibold text-white ${ring}`;

const item = {
  hidden: { opacity: 0, y: 18, filter: "blur(8px)" },
  show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 1.2, ease } },
};

type IconHandle = { startAnimation: () => void; stopAnimation: () => void };

// Replays an animated icon on a timer, so it moves without hover too
function Live({ icon: Icon, size = 16, every = 4000, className }: { icon: React.ElementType; size?: number; every?: number; className?: string }) {
  const ref = React.useRef<IconHandle>(null);
  const reduced = useReducedMotion();
  React.useEffect(() => {
    if (reduced) return;
    const timer = setInterval(() => ref.current?.startAnimation(), every);
    return () => clearInterval(timer);
  }, [every, reduced]);
  return (
    <span aria-hidden className={`inline-flex ${className ?? ""}`} onPointerEnter={() => ref.current?.startAnimation()}>
      <Icon ref={ref} size={size} />
    </span>
  );
}

// Air effect: slow rising bubbles and passing wind lines
function Air() {
  const reduced = useReducedMotion();
  if (reduced) return null;
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {Array.from({ length: 16 }, (_, i) => (
        <motion.span key={i} className="absolute -bottom-6 rounded-full border border-white/30 bg-indigo-300/20 backdrop-blur-[2px]" style={{ left: `${(i * 37) % 100}%`, width: 6 + ((i * 7) % 16), height: 6 + ((i * 7) % 16) }} animate={{ y: [0, -620], x: [0, i % 2 ? 40 : -40, 0], opacity: [0, 0.8, 0] }} transition={{ duration: 11 + (i % 6) * 2, delay: i * 0.8, repeat: Infinity, ease: "linear" }} />
      ))}
      {[18, 52, 81].map((top, i) => (
        <motion.span key={top} className="absolute left-0 h-px w-40 bg-linear-to-r from-transparent via-cyan-300/70 to-transparent" style={{ top: `${top}%` }} initial={{ x: -200 }} animate={{ x: 1100 }} transition={{ duration: 7, delay: i * 2.5, repeat: Infinity, repeatDelay: 3, ease: "easeInOut" }} />
      ))}
    </div>
  );
}

function Confetti({ run }: { run: number }) {
  const reduced = useReducedMotion();
  if (!run || reduced) return null;
  return (
    <div key={run} aria-hidden className="pointer-events-none absolute inset-0 z-30 grid place-items-center">
      {Array.from({ length: 28 }, (_, i) => {
        const angle = (i / 28) * Math.PI * 2;
        const reach = 90 + (i % 4) * 40;
        return (
          <motion.span key={i} className="col-start-1 row-start-1 size-2 rounded-full" style={{ background: ["#6366f1", "#e879f9", "#22d3ee", "#fbbf24"][i % 4] }} initial={{ x: 0, y: 0, opacity: 1 }} animate={{ x: Math.cos(angle) * reach, y: Math.sin(angle) * reach + 60, opacity: 0, scale: 0.4 }} transition={{ duration: 1.8, ease: "easeOut" }} />
        );
      })}
    </div>
  );
}

function Group({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: { value: string; content: React.ReactNode; name: string }[] }) {
  return (
    <ToggleGroup.Root type="single" aria-label={label} value={value} onValueChange={(v) => v && onChange(v)} className="inline-flex gap-0.5 rounded-xl border border-(--line) bg-(--soft) p-1">
      {options.map((o) => (
        <ToggleGroup.Item key={o.value} value={o.value} aria-label={o.name} className={`grid h-8 min-w-8 cursor-pointer place-items-center rounded-lg px-2 text-[0.8em] transition-colors duration-500 data-[state=on]:bg-indigo-600 data-[state=on]:text-white ${ring}`}>
          {o.content}
        </ToggleGroup.Item>
      ))}
    </ToggleGroup.Root>
  );
}

function Toggle({ label, checked, onChange }: { label: React.ReactNode; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center gap-2 text-[0.875em]">
      <Switch.Root checked={checked} onCheckedChange={onChange} className={`h-6.5 w-11.5 cursor-pointer rounded-full bg-(--line) p-0.75 transition-colors duration-500 data-[state=checked]:bg-indigo-600 ${ring}`}>
        <Switch.Thumb className="block size-5 rounded-full bg-white shadow transition-transform duration-500 data-[state=checked]:translate-x-5" />
      </Switch.Root>
      {label}
    </label>
  );
}

export default function PricingCard({ plan = "Pro", monthlyPrice = 19, yearlyPrice = 15, onSelect }: PricingCardProps) {
  const [yearly, setYearly] = React.useState(false);
  const [dark, setDark] = React.useState(true);
  // Follow the host page theme (the "dark" class on <html>); the switch can still override it
  React.useEffect(() => {
    const html = document.documentElement;
    const sync = () => setDark(html.classList.contains("dark"));
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(html, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);
  const [currency, setCurrency] = React.useState<Currency>("USD");
  const [seats, setSeats] = React.useState(1);
  const [addons, setAddons] = React.useState<string[]>([]);
  const [align, setAlign] = React.useState("left");
  const [width, setWidth] = React.useState(MAX);
  const [open, setOpen] = React.useState(false);
  const [line, setLine] = React.useState(0);
  const [burst, setBurst] = React.useState(0);
  const [toast, setToast] = React.useState(false);
  const [ripple, setRipple] = React.useState<{ x: number; y: number; id: number } | null>(null);
  const [root, setRoot] = React.useState<HTMLDivElement | null>(null);
  const [body, setBody] = React.useState<HTMLDivElement | null>(null);
  const drag = React.useRef<{ x: number; width: number } | null>(null);
  const reduced = useReducedMotion();

  React.useEffect(() => {
    const timer = setInterval(() => setLine((n) => (n + 1) % taglines.length), 7000);
    return () => clearInterval(timer);
  }, []);

  React.useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(false), 3500);
    return () => clearTimeout(timer);
  }, [toast, burst]);

  const rate = rates[currency];
  const base = yearly ? yearlyPrice : monthlyPrice;
  const chosen = addonList.filter((a) => addons.includes(a.id));
  const perMonth = base * seats + chosen.reduce((sum, a) => sum + a.price, 0);
  const total = Math.round(perMonth * rate);
  const money = (usd: number) => new Intl.NumberFormat("en-US", { style: "currency", currency, maximumFractionDigits: 0 }).format(usd * rate);
  const clamp = (v: number) => Math.max(MIN, Math.min(MAX, v));
  const current = () => root?.offsetWidth ?? width;
  const justify = align === "center" ? "justify-center" : align === "right" ? "justify-end" : "justify-start";
  const row = `flex flex-wrap items-center gap-3 ${justify}`;

  const theme = {
    "--bg": dark ? "rgba(12,12,18,.95)" : "rgba(255,255,255,.93)",
    "--fg": dark ? "#fafafa" : "#18181b",
    "--muted": dark ? "#a1a1aa" : "#52525b",
    "--line": dark ? "rgba(255,255,255,.14)" : "rgba(0,0,0,.14)",
    "--soft": dark ? "rgba(255,255,255,.06)" : "rgba(0,0,0,.05)",
  } as React.CSSProperties;

  return (
    <MotionConfig reducedMotion="user">
      <Tooltip.Provider delayDuration={300}>
      <div ref={setRoot} className="relative max-w-full text-(--fg)" style={{ ...theme, width, textAlign: align as "left" }}>
        <div className="@container relative overflow-hidden rounded-[28px] bg-(--line) p-0.5 shadow-2xl shadow-indigo-500/20">
          <motion.div aria-hidden className="absolute -inset-3/5 bg-[conic-gradient(transparent_55%,#6366f1,#e879f9,#22d3ee,transparent)]" animate={reduced ? undefined : { rotate: 360 }} transition={{ duration: 14, ease: "linear", repeat: Infinity }} />

          <div ref={setBody} className="group relative min-h-125 overflow-hidden rounded-[26px] bg-(--bg) p-4 backdrop-blur-2xl @md:p-6" onPointerMove={(e) => { const box = e.currentTarget.getBoundingClientRect(); e.currentTarget.style.setProperty("--mx", `${e.clientX - box.left}px`); e.currentTarget.style.setProperty("--my", `${e.clientY - box.top}px`); }}>
            <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(260px_circle_at_var(--mx,50%)_var(--my,50%),rgba(129,140,248,.18),transparent)] opacity-0 transition-opacity duration-700 group-hover:opacity-100" />
            {[
              { pos: "-top-16 -left-10 bg-indigo-500", x: 60 },
              { pos: "-right-10 -bottom-16 bg-fuchsia-500", x: -60 },
              { pos: "top-1/2 left-1/3 bg-cyan-400", x: 90 },
            ].map((blob) => (
              <motion.div key={blob.pos} aria-hidden className={`pointer-events-none absolute size-64 opacity-30 blur-3xl ${blob.pos}`} style={{ borderRadius: "50%" }} animate={reduced ? undefined : { x: [0, blob.x, 0], scale: [1, 1.2, 1], rotate: [0, 180, 360], borderRadius: ["40% 60% 60% 40%", "60% 40% 30% 70%", "40% 60% 60% 40%"] }} transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }} />
            ))}

            <Air />
            <Confetti run={burst} />
            <AnimatePresence>
              {toast && (
                <motion.div role="status" className="absolute inset-x-0 bottom-4 z-30 mx-auto flex w-fit items-center gap-2 rounded-full border border-(--line) bg-(--bg) px-4 py-2 text-[0.875em] shadow-xl backdrop-blur-xl" initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }} transition={{ duration: 0.8, ease }}>
                  <CheckIcon size={16} className="text-emerald-500" />
                  Order confirmed
                </motion.div>
              )}
            </AnimatePresence>

            <motion.div className="relative grid gap-6 @[620px]:grid-cols-2" initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.18 } } }}>
              <div className="grid min-w-0 content-start gap-5">
                <motion.div variants={item} className={row}>
                  <div className="relative size-14 overflow-hidden rounded-2xl shadow-lg shadow-indigo-500/40">
                    <MeshGradient style={{ width: "100%", height: "100%" }} colors={["#4f46e5", "#d946ef", "#22d3ee", "#f97316"]} speed={reduced ? 0 : 0.35} />
                    <Live icon={ZapIcon} size={28} every={3500} className="absolute inset-0 items-center justify-center text-white" />
                  </div>
                  <div>
                    <motion.p className="bg-[linear-gradient(110deg,#6366f1_35%,#f0abfc_50%,#6366f1_65%)] bg-[length:200%_100%] bg-clip-text text-[1.75em] font-extrabold text-transparent" animate={reduced ? undefined : { backgroundPosition: ["200% 0%", "-200% 0%"] }} transition={{ duration: 7, ease: "linear", repeat: Infinity }}>
                      {plan} Plan
                    </motion.p>
                    <AnimatePresence mode="wait">
                      <motion.p key={line} className="text-[0.875em] text-(--muted)" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 1.4 }}>
                        {taglines[line]}
                      </motion.p>
                    </AnimatePresence>
                  </div>
                </motion.div>

                <motion.div variants={item} className={row}>
                  <Toggle label="Yearly" checked={yearly} onChange={setYearly} />
                  <Toggle label={<><Live icon={dark ? MoonIcon : SunIcon} /><span className="sr-only">Dark mode</span></>} checked={dark} onChange={setDark} />
                  <Select.Root value={currency} onValueChange={(v) => setCurrency(v as Currency)}>
                    <Select.Trigger aria-label="Currency" className={`flex cursor-pointer items-center gap-1 rounded-lg border border-(--line) bg-(--soft) px-3 py-1.5 text-[0.875em] ${ring}`}>
                      <Select.Value />
                      <Live icon={ChevronDownIcon} />
                    </Select.Trigger>
                    <Select.Portal container={root}>
                      <Select.Content position="popper" sideOffset={6} className="z-30 min-w-(--radix-select-trigger-width) rounded-xl border border-(--line) bg-(--bg) p-1 text-(--fg) shadow-xl backdrop-blur-xl">
                        <Select.Viewport>
                          {Object.keys(rates).map((code) => (
                            <Select.Item key={code} value={code} className="flex cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-1.5 outline-none data-highlighted:bg-indigo-600 data-highlighted:text-white">
                              <Select.ItemText>{code}</Select.ItemText>
                              <Select.ItemIndicator>
                                <Live icon={CheckIcon} />
                              </Select.ItemIndicator>
                            </Select.Item>
                          ))}
                        </Select.Viewport>
                      </Select.Content>
                    </Select.Portal>
                  </Select.Root>
                </motion.div>

                <motion.div variants={item} className={row}>
                  <NumberFlow className="text-[3.25em] font-extrabold tabular-nums" value={total} format={{ style: "currency", currency, maximumFractionDigits: 0 }} locales="en-US" transformTiming={{ duration: 1600, easing: "ease-out" }} />
                  <span className="text-[0.875em] text-(--muted)">/month</span>
                  {yearly && monthlyPrice > yearlyPrice && (
                    <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-[0.75em] font-semibold text-emerald-500">Save {Math.round((1 - yearlyPrice / monthlyPrice) * 100)}%</span>
                  )}
                </motion.div>

                <motion.div variants={item}>
                  <p className="mb-2 text-[0.875em] text-(--muted)">Team size: <b>{seats}</b></p>
                  <Slider.Root value={[seats]} min={1} max={20} onValueChange={([v]) => setSeats(v)} className="relative flex h-5 touch-none items-center select-none">
                    <Slider.Track className="relative h-1.5 grow rounded-full bg-(--line)">
                      <Slider.Range className="absolute h-full rounded-full bg-linear-to-r from-indigo-500 to-fuchsia-500" />
                    </Slider.Track>
                    <Slider.Thumb aria-label="Team size" className={`block size-5 cursor-grab rounded-full bg-white shadow-md ${ring}`} />
                  </Slider.Root>
                </motion.div>

                <motion.div variants={item} className={row}>
                  <Group label="Alignment" value={align} onChange={setAlign} options={[
                    { value: "left", name: "Align left", content: <AlignLeft className="size-4" /> },
                    { value: "center", name: "Align center", content: <AlignCenter className="size-4" /> },
                    { value: "right", name: "Align right", content: <AlignRight className="size-4" /> },
                  ]} />
                </motion.div>

                <motion.div variants={item} className={row}>
                  {chips.map((chip, i) => (
                    <motion.span key={chip} whileHover={{ y: -3 }} className="flex items-center gap-1.5 rounded-full border border-(--line) bg-(--soft) px-3 py-1.5 text-[0.75em] backdrop-blur-md">
                      <Live icon={[SparklesIcon, WindIcon, ZapIcon][i]} size={14} every={3000 + i * 900} className="text-indigo-400" />
                      {chip}
                    </motion.span>
                  ))}
                </motion.div>
              </div>

              <div className="grid min-w-0 content-start gap-4">
                <motion.p variants={item} className="text-[0.75em] tracking-widest text-(--muted)">ADD-ONS</motion.p>
                {addonList.map((addon) => (
                  <motion.label key={addon.id} variants={item} whileHover={{ x: 4 }} className="flex cursor-pointer items-center gap-3 rounded-xl border border-(--line) bg-(--soft) px-3 py-3 text-[0.875em]">
                    <Checkbox.Root checked={addons.includes(addon.id)} onCheckedChange={() => setAddons((list) => (list.includes(addon.id) ? list.filter((id) => id !== addon.id) : [...list, addon.id]))} className={`grid size-5 shrink-0 cursor-pointer place-items-center rounded-md border border-(--line) data-[state=checked]:bg-indigo-600 data-[state=checked]:text-white ${ring}`}>
                      <Checkbox.Indicator>
                        <CheckIcon size={14} />
                      </Checkbox.Indicator>
                    </Checkbox.Root>
                    <span className="grid size-8 shrink-0 place-items-center rounded-full bg-indigo-500/15 text-indigo-400">
                      <addon.Icon size={16} />
                    </span>
                    <Tooltip.Root>
                      <Tooltip.Trigger asChild>
                        <span className="underline decoration-dotted underline-offset-4">{addon.label}</span>
                      </Tooltip.Trigger>
                      <Tooltip.Portal container={root}>
                        <Tooltip.Content sideOffset={6} className="z-30 rounded-lg border border-(--line) bg-(--bg) px-3 py-1.5 text-[0.75em] text-(--fg) shadow-xl">
                          {addon.tip}
                        </Tooltip.Content>
                      </Tooltip.Portal>
                    </Tooltip.Root>
                    <span className="ml-auto text-(--muted)">+{money(addon.price)}</span>
                  </motion.label>
                ))}

                <motion.div variants={item}>
                  <div className="mb-1.5 flex justify-between text-[0.75em] text-(--muted)">
                    <span>Add-ons selected</span>
                    <span>{chosen.length} / {addonList.length}</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-(--line)">
                    <motion.div className="h-full rounded-full bg-linear-to-r from-cyan-400 via-indigo-500 to-fuchsia-500" initial={{ width: 0 }} animate={{ width: `${(chosen.length / addonList.length) * 100}%` }} transition={{ duration: 1.2, ease }} />
                  </div>
                </motion.div>

                <motion.button variants={item} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }} type="button" className={`relative overflow-hidden ${cta}`} onClick={() => setOpen(true)} onPointerDown={(e) => { const box = e.currentTarget.getBoundingClientRect(); setRipple({ x: e.clientX - box.left, y: e.clientY - box.top, id: Date.now() }); }}>
                  {ripple && <motion.span key={ripple.id} aria-hidden className="pointer-events-none absolute size-10 rounded-full bg-white/40" style={{ left: ripple.x - 20, top: ripple.y - 20 }} initial={{ scale: 0, opacity: 1 }} animate={{ scale: 14, opacity: 0 }} transition={{ duration: 1 }} />}
                  Review order <Live icon={ArrowRightIcon} every={2500} />
                </motion.button>

                <motion.div variants={item} className={row}>
                  <span role="img" aria-label="Rated 5 out of 5" className="flex">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Live key={n} icon={StarIcon} every={4000 + n * 300} className="text-amber-400 [&_svg]:fill-amber-400" />
                    ))}
                  </span>
                  <span className="text-[0.75em] text-(--muted)">Demo rating</span>
                </motion.div>
              </div>
            </motion.div>

            <Dialog.Root open={open} onOpenChange={setOpen}>
              <AnimatePresence>
                {open && (
                  <Dialog.Portal forceMount container={body}>
                    <Dialog.Overlay forceMount asChild>
                      <motion.div className="absolute inset-0 z-10 bg-black/30 backdrop-blur-md" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.8 }} />
                    </Dialog.Overlay>
                    <Dialog.Content forceMount asChild aria-describedby={undefined}>
                      <motion.aside className="absolute inset-y-0 right-0 z-20 flex w-[min(320px,90%)] flex-col gap-4 overflow-y-auto border-l border-(--line) bg-(--bg) p-6 backdrop-blur-2xl" initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ duration: 0.9, ease }}>
                        <div className="flex items-center justify-between">
                          <Dialog.Title className="font-bold">Order summary</Dialog.Title>
                          <Dialog.Close aria-label="Close" className={`cursor-pointer rounded-lg p-1 ${ring}`}>
                            <XIcon size={20} />
                          </Dialog.Close>
                        </div>
                        {[{ label: `${plan} x ${seats}`, price: base * seats }, ...chosen].map((row) => (
                          <div key={row.label} className="flex justify-between gap-3 text-[0.875em] text-(--muted)">
                            <span>{row.label}</span>
                            <span>{money(row.price)}</span>
                          </div>
                        ))}
                        <div className="flex justify-between border-t border-(--line) pt-4 font-bold">
                          <span>Total / month</span>
                          <span>{money(perMonth)}</span>
                        </div>
                        <p className="text-[0.75em] text-(--muted)">{yearly ? "Billed yearly." : "Billed monthly."} Exchange rates are demo values.</p>
                        <button type="button" className={`${cta} mt-auto`} onClick={() => { onSelect?.({ yearly, total, currency, addons }); setOpen(false); setBurst((n) => n + 1); setToast(true); }}>
                          Confirm
                        </button>
                      </motion.aside>
                    </Dialog.Content>
                  </Dialog.Portal>
                )}
              </AnimatePresence>
            </Dialog.Root>
          </div>
        </div>

        <button
          type="button"
          role="separator"
          aria-orientation="vertical"
          aria-label="Resize card"
          aria-valuemin={MIN}
          aria-valuemax={MAX}
          aria-valuenow={width}
          className={`absolute top-1/2 -right-3.5 hidden h-18 w-2.5 -translate-y-1/2 cursor-ew-resize touch-none rounded-full bg-indigo-500 sm:block ${ring}`}
          onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); drag.current = { x: e.clientX, width: current() }; }}
          onPointerMove={(e) => { if (drag.current) setWidth(clamp(drag.current.width + (e.clientX - drag.current.x) * 2)); }}
          onPointerUp={() => (drag.current = null)}
          onPointerCancel={() => (drag.current = null)}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") setWidth(clamp(current() - 20));
            if (e.key === "ArrowRight") setWidth(clamp(current() + 20));
          }}
        />
      </div>
      </Tooltip.Provider>
    </MotionConfig>
  );
}
