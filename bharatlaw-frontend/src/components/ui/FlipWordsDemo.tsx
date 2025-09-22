import React from "react";
import { FlipWords } from "./FlipWords";

export function FlipWordsDemo() {
  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-8">
      <div className="max-w-4xl mx-auto text-center">
        <h1 className="text-6xl font-bold text-white mb-8 font-serif">
          BHARATLAW
        </h1>

        <div className="text-2xl text-gray-300 mb-8 flex items-center justify-center gap-3">
          <span>Your</span>
          <FlipWords
            words={["Advocate", "Legal Assistant", "Justice Partner", "Law Guide", "Legal Expert", "AI Counselor"]}
            duration={4000}
            className="text-gold font-bold text-3xl"
          />
          <span>in the Digital Age</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-16">
          <div className="bg-gray-900/50 p-6 rounded-lg border border-gray-700/50">
            <h3 className="text-xl font-semibold text-white mb-4">Features</h3>
            <ul className="text-gray-300 text-left space-y-2">
              <li>✅ Smooth word transitions</li>
              <li>✅ Customizable duration</li>
              <li>✅ Letter-by-letter animation</li>
              <li>✅ Legal-themed words</li>
              <li>✅ Responsive design</li>
            </ul>
          </div>

          <div className="bg-gray-900/50 p-6 rounded-lg border border-gray-700/50">
            <h3 className="text-xl font-semibold text-white mb-4">Animation</h3>
            <ul className="text-gray-300 text-left space-y-2">
              <li>⚡ 2-second word duration</li>
              <li>🎯 Letter stagger effect</li>
              <li>🔄 Continuous cycling</li>
              <li>🎨 Gold accent color</li>
              <li>📱 Mobile optimized</li>
            </ul>
          </div>
        </div>

        <div className="mt-12 text-gray-400">
          <p>Watch the words flip through different legal roles and services!</p>
        </div>
      </div>
    </div>
  );
}