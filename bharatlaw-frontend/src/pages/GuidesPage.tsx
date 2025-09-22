import React from 'react';
import { Link } from 'react-router-dom';
import { FileText, Scale, BookOpen, Shield } from 'lucide-react';
import { BackgroundBeams } from '../components/ui/LegalBackgroundBeams';

const guides = [
  {
    title: "How to File a First Information Report (FIR)",
    description: "A step-by-step guide to the process of filing an FIR in India.",
    link: "/guides/how-to-file-fir",
    icon: Shield,
    color: "text-red-400"
  },
  {
    title: "How to Register a Property",
    description: "A step-by-step guide to the process of registering a property in India.",
    link: "/guides/how-to-register-property",
    icon: BookOpen,
    color: "text-blue-400"
  },
  {
    title: "How to File a Consumer Complaint",
    description: "A step-by-step guide to the process of filing a consumer complaint in India.",
    link: "/guides/how-to-file-consumer-complaint",
    icon: Scale,
    color: "text-green-400"
  }
];

const GuidesPage: React.FC = () => {
  return (
    <div className="relative min-h-screen bg-gradient-to-b from-gray-900 to-black overflow-hidden">
      {/* Background Beams */}
      <BackgroundBeams className="absolute inset-0" />

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <div className="relative w-20 h-20 mx-auto mb-8">
            <div className="absolute inset-0 bg-white rounded-full animate-pulse shadow-2xl shadow-white/30" />
            <div className="relative w-full h-full bg-white rounded-full flex items-center justify-center border-4 border-gray-200 shadow-xl">
              <FileText className="w-10 h-10 text-black" />
            </div>
          </div>

          <h1 className="text-4xl md:text-5xl font-bold text-white mb-6 font-heading">
            Legal Guides
          </h1>

          <p className="text-xl text-gray-300 leading-relaxed max-w-3xl mx-auto">
            Step-by-step guides to common legal procedures in India, designed to help you navigate the legal system with confidence.
          </p>
        </div>

        {/* Guides Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {guides.map((guide, index) => {
            const Icon = guide.icon
            return (
              <Link
                to={guide.link}
                key={index}
                className="group bg-gray-800/50 backdrop-blur-xl border border-gray-700/50 rounded-2xl p-6 hover:bg-gray-800/70 hover:border-gray-600/70 transition-all duration-300 hover:scale-105 hover:shadow-2xl"
              >
                <div className="text-center">
                  <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                    <Icon className={`w-8 h-8 ${guide.color}`} />
                  </div>
                  <h2 className="text-xl font-bold text-white mb-3 font-heading group-hover:text-yellow-400 transition-colors duration-300">
                    {guide.title}
                  </h2>
                  <p className="text-gray-400 leading-relaxed group-hover:text-gray-300 transition-colors duration-300">
                    {guide.description}
                  </p>
                  <div className="mt-4 flex items-center justify-center text-yellow-400 group-hover:text-yellow-300 transition-colors duration-300">
                    <span className="text-sm font-medium">Read Guide</span>
                    <FileText className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform duration-300" />
                  </div>
                </div>
              </Link>
            )
          })}
        </div>

        {/* Disclaimer */}
        <div className="mt-16 bg-red-900/20 border border-red-500/30 rounded-2xl p-6">
          <div className="flex items-start space-x-4">
            <Shield className="w-6 h-6 text-red-400 flex-shrink-0 mt-1" />
            <div>
              <h3 className="text-lg font-bold text-white mb-2">Important Disclaimer</h3>
              <p className="text-gray-300 text-sm leading-relaxed">
                These guides are for informational purposes only and do not constitute legal advice.
                Laws and procedures may vary by jurisdiction and can change over time.
                Always consult qualified legal professionals for specific legal matters.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GuidesPage;
