import React from "react";

export function ResizableNavbarDemo() {
  return (
    <div className="min-h-screen bg-black p-8 pt-32">
      <div className="max-w-4xl mx-auto text-center">
        <h1 className="text-4xl font-bold text-white mb-6">
          Resizable Navbar Demo
        </h1>
        <p className="text-lg text-gray-300 mb-8">
          The resizable navbar is now integrated into your Layout component!
        </p>

        <div className="bg-gray-900/50 p-6 rounded-lg border border-gray-700/50 mb-8">
          <h2 className="text-2xl font-semibold text-white mb-4">🎯 Features Added</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
            <div>
              <h3 className="font-semibold text-gold mb-2">Scroll Detection</h3>
              <ul className="text-gray-300 space-y-1">
                <li>• Detects scroll position using framer-motion</li>
                <li>• Triggers resize when scrollY > 100px</li>
                <li>• Smooth state transitions</li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-gold mb-2">Visual Effects</h3>
              <ul className="text-gray-300 space-y-1">
                <li>• Resizes from 100% to 70% width</li>
                <li>• Adds backdrop blur and shadow</li>
                <li>• Spring-based animations</li>
                <li>• Rounded corners when resized</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="bg-gray-900/50 p-6 rounded-lg border border-gray-700/50">
          <h2 className="text-2xl font-semibold text-white mb-4">🔧 Implementation</h2>
          <div className="text-left text-gray-300 space-y-2">
            <p><strong>✅ Preserved:</strong> All existing navbar functionality</p>
            <p><strong>✅ Added:</strong> Scroll-based resizing with framer-motion</p>
            <p><strong>✅ Maintained:</strong> Authentication, mobile menu, user dropdown</p>
            <p><strong>✅ Enhanced:</strong> Professional animations and visual effects</p>
          </div>
        </div>

        <div className="mt-12 text-gray-400">
          <p>Scroll on any page to see your navbar resize! 🎨</p>
        </div>
      </div>
    </div>
  );
}