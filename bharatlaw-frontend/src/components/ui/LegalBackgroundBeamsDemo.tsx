import React from "react";
import { BackgroundBeams } from "./LegalBackgroundBeams";

export function LegalBackgroundBeamsDemo() {
  return (
    <div className="h-[60rem] w-full rounded-md bg-black relative flex flex-col items-center justify-center antialiased">
      <div className="max-w-2xl mx-auto p-4 relative z-10">
        <h1 className="relative z-10 text-4xl md:text-7xl bg-clip-text text-transparent bg-gradient-to-b from-white to-gray-400 text-center font-sans font-bold">
          BharatLaw AI
        </h1>
        <p className="text-gray-300 max-w-lg mx-auto my-4 text-sm text-center relative z-10">
          ✨ Enhanced Background Beams - More Visible & Professional
        </p>
        <p className="text-neutral-400 max-w-lg mx-auto my-4 text-sm text-center relative z-10">
          Professional legal assistance powered by artificial intelligence.
          Specializing in Indian constitutional law, criminal procedure,
          civil litigation, and corporate compliance.
        </p>
        <div className="flex gap-4 justify-center mt-8 relative z-10">
          <button className="px-6 py-3 bg-white text-black rounded-lg font-semibold hover:bg-gray-100 transition-colors shadow-lg">
            Get Started
          </button>
          <button className="px-6 py-3 border border-white text-white rounded-lg font-semibold hover:bg-white hover:text-black transition-colors">
            Learn More
          </button>
        </div>
      </div>
      <BackgroundBeams />
    </div>
  );
}