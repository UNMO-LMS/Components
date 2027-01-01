import { createRoot } from "react-dom/client";
import BubblePricingCard from "./BubblePricingCard";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <main className="flex min-h-screen items-center justify-center overflow-x-hidden bg-[#12082e] p-4">
    <BubblePricingCard />
  </main>
);