import { createRoot } from "react-dom/client";
import BubblePricingCard from "./BubblePricingCard";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <main className="flex min-h-screen items-center justify-center bg-zinc-100 p-6 dark:bg-zinc-900">
    <BubblePricingCard />
  </main>
);
