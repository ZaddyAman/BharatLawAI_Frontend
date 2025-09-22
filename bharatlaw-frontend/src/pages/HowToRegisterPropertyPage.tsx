import React from 'react';
import { CheckSquare, AlertTriangle } from 'lucide-react';

const HowToRegisterPropertyPage: React.FC = () => {
  const steps = [
    {
      title: "Title Verification and Due diligence",
      content: "Before buying a property, it is essential to verify the title of the property. This involves checking the original and previous documents of the property to ensure there are no disputes or pending litigation.",
      tip: "It is highly recommended to hire a lawyer to conduct a thorough title search."
    },
    {
      title: "Preparation of the Sale Deed",
      content: "The sale deed is the primary legal document that transfers the ownership of the property from the seller to the buyer. It is prepared on a non-judicial stamp paper of the appropriate value.",
      tip: "The value of the stamp paper is determined by the state government and varies from state to state."
    },
    {
      title: "Payment of Stamp Duty and Registration Charges",
      content: "The buyer is responsible for paying the stamp duty and registration charges. These charges are a percentage of the property's market value.",
      tip: "The payment can be made online or at the designated banks."
    },
    {
      title: "Execution of the Sale Deed",
      content: "The sale deed is executed by the seller and the buyer in the presence of two witnesses. The parties and the witnesses sign the document.",
      tip: "Ensure that all the details in the sale deed are correct before signing."
    },
    {
      title: "Registration of the Sale Deed",
      content: "The executed sale deed is registered at the Sub-Registrar's office in the jurisdiction where the property is located. The original documents, along with the proof of payment of stamp duty, are submitted.",
      tip: "The registration must be done within four months from the date of execution of the sale deed."
    },
    {
      title: "Mutation of the Property",
      content: "After the registration of the sale deed, the buyer has to apply for mutation of the property. Mutation is the process of changing the title ownership of the property from the seller to the buyer in the records of the local municipal body.",
      tip: "This is an important step to ensure that the property tax bills are generated in the name of the new owner."
    }
  ];

  return (
    <div className="max-w-4xl mx-auto p-8 text-white">
      <h1 className="text-4xl font-bold mb-4">How to Register a Property</h1>
      <p className="text-lg text-gray-400 mb-8">A step-by-step guide to the process of registering a property in India.</p>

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

export default HowToRegisterPropertyPage;
