import React from "react";
import { GlowingStarsBackgroundCard } from "./GlowingStarsBackgroundCard";
import { Scale, Gavel, Users, Shield } from "lucide-react";

export function GlowingStarsDemo() {
  return (
    <div className="min-h-screen bg-black p-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-bold text-white text-center mb-12 font-serif">
          ✨ Enhanced Service Cards with Glowing Stars
        </h1>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <GlowingStarsBackgroundCard
            icon={<Scale size={48} className="text-white" />}
            title="Constitutional Law"
            description="Fundamental rights, constitutional interpretation, and judicial review."
          />

          <GlowingStarsBackgroundCard
            icon={<Gavel size={48} className="text-white" />}
            title="Criminal Law"
            description="IPC, CrPC, evidence law, and criminal procedure."
          />

          <GlowingStarsBackgroundCard
            icon={<Users size={48} className="text-white" />}
            title="Civil Litigation"
            description="Contract disputes, property law, and civil procedures."
          />

          <GlowingStarsBackgroundCard
            icon={<Shield size={48} className="text-white" />}
            title="Corporate Law"
            description="Company law, securities regulation, and compliance."
          />
        </div>

        <div className="mt-16 text-center">
          <h2 className="text-2xl font-bold text-white mb-4 font-serif">
            🎯 Interactive Features
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            <div className="bg-gray-900/50 p-6 rounded-lg border border-gray-700/50">
              <h3 className="text-lg font-semibold text-white mb-2">Hover Animation</h3>
              <p className="text-gray-300 text-sm">All stars glow when you hover over a card</p>
            </div>
            <div className="bg-gray-900/50 p-6 rounded-lg border border-gray-700/50">
              <h3 className="text-lg font-semibold text-white mb-2">Random Animation</h3>
              <p className="text-gray-300 text-sm">Stars randomly animate every 3 seconds</p>
            </div>
            <div className="bg-gray-900/50 p-6 rounded-lg border border-gray-700/50">
              <h3 className="text-lg font-semibold text-white mb-2">Legal Theme</h3>
              <p className="text-gray-300 text-sm">Gold and blue colors matching your brand</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}