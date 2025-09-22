"use client";
import { MaskContainer } from "./svg-mask-effect";

export function SVGMaskEffectDemo() {
  return (
    <div className="flex h-[40rem] w-full items-center justify-center overflow-hidden">
      <MaskContainer
        revealText={
          <p className="mx-auto max-w-4xl text-center text-4xl font-bold text-slate-800 dark:text-white">
            Justice is not just a word, it's a promise. BharatLaw AI brings
            clarity to complexity, making legal knowledge accessible to all.
          </p>
        }
        className="h-[40rem] rounded-md border text-white dark:text-black"
      >
        Experience the power of{" "}
        <span className="text-yellow-500">AI-driven legal research</span> with
        comprehensive Indian law database and{" "}
        <span className="text-yellow-500">intelligent analysis</span>.
      </MaskContainer>
    </div>
  );
}