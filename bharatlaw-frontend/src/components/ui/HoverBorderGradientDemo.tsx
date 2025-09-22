import React from "react";
import { HoverBorderGradient } from "./HoverBorderGradient";
import { ArrowRight, Scale, Gavel } from "lucide-react";

export function HoverBorderGradientDemo() {
  return (
    <div className="min-h-screen bg-black p-8 pt-32">
      <div className="max-w-4xl mx-auto text-center">
        <h1 className="text-4xl font-bold text-white mb-6">
          Hover Border Gradient Demo
        </h1>
        <p className="text-lg text-gray-300 mb-8">
          Beautiful animated gradient border effects for buttons!
        </p>

        <div className="bg-gray-900/50 p-6 rounded-lg border border-gray-700/50 mb-8">
          <h2 className="text-2xl font-semibold text-white mb-4">🎨 Features</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
            <div>
              <h3 className="font-semibold text-gold mb-2">Animation</h3>
              <ul className="text-gray-300 space-y-1">
                <li>• Rotating gradient border</li>
                <li>• Smooth hover transitions</li>
                <li>• Customizable duration</li>
                <li>• Clockwise/counter-clockwise</li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-gold mb-2">Effects</h3>
              <ul className="text-gray-300 space-y-1">
                <li>• Blur filter for glow</li>
                <li>• Gradient highlight on hover</li>
                <li>• Smooth color transitions</li>
                <li>• Professional appearance</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          <div className="flex flex-col items-center space-y-4">
            <h3 className="text-xl font-semibold text-white">Primary Button</h3>
            <HoverBorderGradient
              containerClassName="rounded-full"
              as="button"
              className="bg-gold text-black hover:bg-gold/90 px-6 py-3 text-lg font-semibold flex items-center space-x-2"
              duration={1.5}
              clockwise={true}
            >
              <span>Get Started</span>
              <ArrowRight className="w-5 h-5" />
            </HoverBorderGradient>
          </div>

          <div className="flex flex-col items-center space-y-4">
            <h3 className="text-xl font-semibold text-white">Legal Theme</h3>
            <HoverBorderGradient
              containerClassName="rounded-full"
              as="button"
              className="bg-black text-white hover:bg-gray-900 px-6 py-3 text-lg font-semibold flex items-center space-x-2"
              duration={2}
              clockwise={false}
            >
              <Scale className="w-5 h-5" />
              <span>Legal Assistant</span>
            </HoverBorderGradient>
          </div>

          <div className="flex flex-col items-center space-y-4">
            <h3 className="text-xl font-semibold text-white">Justice Theme</h3>
            <HoverBorderGradient
              containerClassName="rounded-full"
              as="button"
              className="bg-white text-black hover:bg-gray-100 px-6 py-3 text-lg font-semibold flex items-center space-x-2"
              duration={1}
              clockwise={true}
            >
              <Gavel className="w-5 h-5" />
              <span>Justice Partner</span>
            </HoverBorderGradient>
          </div>
        </div>

        <div className="bg-gray-900/50 p-6 rounded-lg border border-gray-700/50">
          <h2 className="text-2xl font-semibold text-white mb-4">🔧 Implementation</h2>
          <div className="text-left text-gray-300 space-y-2">
            <p><strong>✅ Applied to:</strong> Landing page sign up button</p>
            <p><strong>✅ Features:</strong> Rotating gradient border animation</p>
            <p><strong>✅ Theme:</strong> Gold gradient matching legal brand</p>
            <p><strong>✅ Duration:</strong> 1.5 seconds for smooth rotation</p>
            <p><strong>✅ Direction:</strong> Clockwise rotation</p>
          </div>
        </div>

        <div className="mt-12 text-gray-400">
          <p>Hover over the buttons above to see the beautiful gradient border effects! ✨</p>
        </div>
      </div>
    </div>
  );
}