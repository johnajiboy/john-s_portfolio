import { Opening } from "@/components/Opening";
import { SelectedEdits } from "@/components/SelectedEdits";
import { LaterSection } from "@/components/LaterSection";

export default function Home() {
  return (
    <>
      <Opening />
      <SelectedEdits />
      <LaterSection id="about" number="06" title="About" />
      <LaterSection id="hire" number="10" title="Hire me" />
      <footer className="border-t border-cream/10 px-5 py-10 pb-[max(2.5rem,env(safe-area-inset-bottom))] text-center font-mono text-xs text-cream/40">
        Animation sample · Phase 1 · placeholder content
      </footer>
    </>
  );
}
