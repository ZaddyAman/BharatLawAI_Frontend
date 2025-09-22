import React from "react";
import { InfiniteMovingCards } from "./infinite-moving-cards";
import { Scale, Gavel, Users, Shield } from "lucide-react";

export function InfiniteMovingCardsDemo() {
  return (
    <div className="min-h-screen bg-black p-8 pt-32">
      <div className="max-w-6xl mx-auto text-center">
        <h1 className="text-4xl font-bold text-white mb-6">
          Infinite Moving Legal Services
        </h1>
        <p className="text-lg text-gray-300 mb-8">
          Beautiful animated cards that continuously move in a loop, showcasing our legal expertise!
        </p>

        <div className="bg-gray-900/50 p-6 rounded-lg border border-gray-700/50 mb-8">
          <h2 className="text-2xl font-semibold text-white mb-4">🚀 Features</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
            <div>
              <h3 className="font-semibold text-gold mb-2">Animation</h3>
              <ul className="text-gray-300 space-y-1">
                <li>• Continuous horizontal movement</li>
                <li>• Smooth infinite loop</li>
                <li>• Customizable speed & direction</li>
                <li>• Pause on hover functionality</li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-gold mb-2">Design</h3>
              <ul className="text-gray-300 space-y-1">
                <li>• Legal-themed styling</li>
                <li>• Gradient backgrounds</li>
                <li>• Professional typography</li>
                <li>• Responsive design</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mb-12">
          <InfiniteMovingCards
            items={demoLegalServices}
            direction="right"
            speed="slow"
            pauseOnHover={true}
            className="py-8"
          />
        </div>

        <div className="bg-gray-900/50 p-6 rounded-lg border border-gray-700/50">
          <h2 className="text-2xl font-semibold text-white mb-4">⚖️ Legal Services Showcase</h2>
          <div className="text-left text-gray-300 space-y-2">
            <p><strong>✅ Constitutional Law:</strong> Fundamental rights and judicial review</p>
            <p><strong>✅ Criminal Law:</strong> IPC, CrPC, and evidence law</p>
            <p><strong>✅ Civil Litigation:</strong> Contract disputes and property law</p>
            <p><strong>✅ Corporate Law:</strong> Company law and compliance</p>
            <p><strong>✅ Family Law:</strong> Divorce, custody, and adoption</p>
            <p><strong>✅ Intellectual Property:</strong> Patents, trademarks, copyright</p>
          </div>
        </div>

        <div className="mt-12 text-gray-400">
          <p>Hover over the cards to pause the animation! ✨</p>
        </div>
      </div>
    </div>
  );
}

const demoLegalServices = [
  {
    quote: "Fundamental rights, constitutional interpretation, and judicial review. Expert guidance on constitutional matters and legal frameworks.",
    name: "Constitutional Law",
    title: "Legal Framework",
    icon: <Scale size={48} className="text-white" />
  },
  {
    quote: "IPC, CrPC, evidence law, and criminal procedure. Comprehensive criminal law assistance and defense strategies.",
    name: "Criminal Law",
    title: "Justice System",
    icon: <Gavel size={48} className="text-white" />
  },
  {
    quote: "Contract disputes, property law, and civil procedures. Professional civil litigation support and dispute resolution.",
    name: "Civil Litigation",
    title: "Dispute Resolution",
    icon: <Users size={48} className="text-white" />
  },
  {
    quote: "Company law, securities regulation, and compliance. Corporate governance and business law expertise.",
    name: "Corporate Law",
    title: "Business Law",
    icon: <Shield size={48} className="text-white" />
  },
  {
    quote: "Family law matters including divorce, custody, and adoption. Compassionate legal support for family issues.",
    name: "Family Law",
    title: "Family Matters",
    icon: <Users size={48} className="text-white" />
  },
  {
    quote: "Intellectual property rights, patents, trademarks, and copyright protection. Safeguarding your innovations.",
    name: "Intellectual Property",
    title: "Innovation Protection",
    icon: <Shield size={48} className="text-white" />
  }
];