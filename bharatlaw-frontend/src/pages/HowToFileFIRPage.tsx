import React from 'react';
import { BookOpen, CheckSquare, AlertTriangle } from 'lucide-react';

const HowToFileFIRPage: React.FC = () => {
  const steps = [
    {
      title: "Go to the Police Station",
      content: "Visit the police station that has jurisdiction over the area where the offense was committed. For cognizable offenses, the police are obligated to register an FIR.",
      tip: "If you are unsure about the jurisdiction, you can go to any police station, and they will guide you to the correct one."
    },
    {
      title: "Narrate the Incident to the Officer",
      content: "Clearly and concisely describe the incident to the duty officer. Provide all relevant details, such as the date, time, location, and a description of the people involved.",
      tip: "It is advisable to write down the details of the incident beforehand to ensure you don't miss any important points."
    },
    {
      title: "The Officer will Record the Information",
      content: "The police officer will record your statement in writing. This will form the basis of the FIR.",
      tip: "You have the right to have the FIR read out to you to ensure it is accurate."
    },
    {
      title: "Review and Sign the FIR",
      content: "Once the FIR is written, carefully review it to ensure all the details are correct. If everything is accurate, sign the document.",
      tip: "Only sign the FIR after you are satisfied with its contents. You are entitled to a free copy of the FIR."
    },
    {
      title: "Get a Free Copy of the FIR",
      content: "The police are legally bound to provide you with a free copy of the FIR. This copy is your proof that the FIR has been registered.",
      tip: "Keep the FIR copy in a safe place, as it contains the FIR number, which is crucial for all future reference."
    }
  ];

  return (
    <div className="max-w-4xl mx-auto p-8 text-white">
      <h1 className="text-4xl font-bold mb-4">How to File a First Information Report (FIR)</h1>
      <p className="text-lg text-gray-400 mb-8">A step-by-step guide to the process of filing an FIR in India.</p>

      <div className="space-y-6">
        {steps.map((step, index) => (
          <div key={index} className="bg-gray-800 p-6 rounded-lg border border-gray-700">
            <h2 className="text-2xl font-semibold mb-2 text-blue-400">Step {index + 1}: {step.title}</h2>
            <p className="text-gray-300 leading-relaxed">{step.content}</p>
            {step.tip && (
              <div className="mt-4 p-3 bg-gray-700/50 rounded-lg flex items-start space-x-3">
                <CheckSquare className="w-5 h-5 text-green-400 mt-1 flex-shrink-0" />
                <p className="text-gray-400"><span className="font-semibold">Tip:</span> {step.tip}</p>
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="mt-8 p-4 bg-yellow-900/40 border border-yellow-700 rounded-lg flex items-start space-x-4">
        <AlertTriangle className="w-6 h-6 text-yellow-300 mt-1 flex-shrink-0" />
        <div>
          <h3 className="text-xl font-semibold text-yellow-300">Important Note</h3>
          <p className="text-yellow-200 mt-2">This guide is for informational purposes only and does not constitute legal advice. For specific legal issues, it is always recommended to consult with a qualified lawyer.</p>
        </div>
      </div>
    </div>
  );
};

export default HowToFileFIRPage;