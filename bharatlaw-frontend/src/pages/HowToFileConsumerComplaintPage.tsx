import React from 'react';
import { CheckSquare, AlertTriangle } from 'lucide-react';

const HowToFileConsumerComplaintPage: React.FC = () => {
  const steps = [
    {
      title: "Send a Legal Notice to the Seller/Service Provider",
      content: "Before approaching the consumer court, it is mandatory to send a legal notice to the seller or service provider, detailing the grievance and the desired resolution. This gives them an opportunity to rectify the issue.",
      tip: "Keep a copy of the legal notice and the postal receipt as proof."
    },
    {
      title: "Draft the Consumer Complaint",
      content: "If the issue is not resolved after sending the legal notice, you can draft a consumer complaint. The complaint should include your name and address, the name and address of the opposite party, the facts of the case, and the relief you are seeking.",
      tip: "You can draft the complaint yourself or hire a lawyer."
    },
    {
      title: "Attach Supporting Documents",
      content: "Attach all relevant documents that support your claim, such as a copy of the bill, warranty card, legal notice, and any correspondence with the seller/service provider.",
      tip: "Make sure to have multiple copies of all documents."
    },
    {
      title: "Pay the Court Fee",
      content: "A nominal court fee has to be paid depending on the value of the claim. The fee can be paid in the form of a demand draft.",
      tip: "The court fee is very minimal and is intended to discourage frivolous complaints."
    },
    {
      title: "File the Complaint",
      content: "The complaint can be filed in the District Consumer Disputes Redressal Forum, State Commission, or the National Commission, depending on the value of the claim.",
      tip: "You can file the complaint in person, by post, or online through the E-Daakhil portal."
    }
  ];

  return (
    <div className="max-w-4xl mx-auto p-8 text-white">
      <h1 className="text-4xl font-bold mb-4">How to File a Consumer Complaint</h1>
      <p className="text-lg text-gray-400 mb-8">A step-by-step guide to the process of filing a consumer complaint in India.</p>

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

export default HowToFileConsumerComplaintPage;
