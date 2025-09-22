import React from 'react'
import { Scale, Database, Gavel, Shield, Users } from 'lucide-react'
import { BackgroundBeams } from '../components/ui/LegalBackgroundBeams'

const AboutPage: React.FC = () => {
  const features = [
    {
      icon: Database,
      title: 'Comprehensive Legal Database',
      description: 'Access thousands of Indian legal statutes, case law, and precedents in one place.'
    },
    {
      icon: Gavel,
      title: 'AI-Powered Analysis',
      description: 'Advanced AI trained on Indian legal texts for accurate, contextual insights.'
    },
    {
      icon: Shield,
      title: 'Secure & Professional',
      description: 'Enterprise-grade security ensuring confidentiality and data protection.'
    }
  ]

  return (
    <div className="relative min-h-screen bg-gradient-to-b from-gray-900 to-black overflow-hidden">
      {/* Background Beams */}
      <BackgroundBeams className="absolute inset-0" />

      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <div className="relative w-24 h-24 mx-auto mb-8">
            <div className="absolute inset-0 bg-white rounded-full animate-pulse shadow-2xl shadow-white/30" />
            <div className="relative w-full h-full bg-white rounded-full flex items-center justify-center border-4 border-gray-200 shadow-xl">
              <Scale className="w-12 h-12 text-black" />
            </div>
          </div>

          <h1 className="text-4xl md:text-5xl font-bold text-white mb-6 font-heading">
            About BharatLaw AI
          </h1>

          <p className="text-xl text-gray-300 leading-relaxed max-w-2xl mx-auto">
            Bridging traditional legal expertise with cutting-edge AI technology to make Indian law accessible to everyone.
          </p>
        </div>

        {/* Mission Section */}
        <div className="bg-gray-800/50 backdrop-blur-xl border border-gray-700/50 rounded-2xl p-8 mb-12">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-white mb-4 font-heading">Our Mission</h2>
            <p className="text-gray-300 leading-relaxed">
              To democratize access to legal knowledge by combining traditional legal scholarship with advanced AI technology,
              making complex Indian legal information understandable and actionable for individuals, businesses, and legal professionals.
            </p>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-3 gap-8 mb-12">
          {features.map((feature, index) => {
            const Icon = feature.icon
            return (
              <div
                key={index}
                className="bg-gray-800/50 backdrop-blur-xl border border-gray-700/50 rounded-2xl p-6 text-center hover:bg-gray-800/70 transition-all duration-300"
              >
                <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4">
                  <Icon className="w-8 h-8 text-black" />
                </div>
                <h3 className="text-lg font-bold text-white mb-3 font-heading">{feature.title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">{feature.description}</p>
              </div>
            )
          })}
        </div>

        {/* Disclaimer */}
        <div className="bg-red-900/20 border border-red-500/30 rounded-2xl p-6 mb-12">
          <div className="flex items-start space-x-4">
            <Shield className="w-6 h-6 text-red-400 flex-shrink-0 mt-1" />
            <div>
              <h3 className="text-lg font-bold text-white mb-2">Important Disclaimer</h3>
              <p className="text-gray-300 text-sm leading-relaxed">
                This AI platform provides general legal information for educational purposes only.
                It does not constitute legal advice or create an attorney-client relationship.
                Always consult qualified legal professionals for specific legal matters.
              </p>
            </div>
          </div>
        </div>

        {/* Contact Section */}
        <div className="text-center">
          <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-6">
            <Users className="w-8 h-8 text-black" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-4 font-heading">Need Professional Help?</h2>
          <p className="text-gray-400 mb-6 max-w-xl mx-auto">
            For confidential legal matters requiring personal representation, consult licensed attorneys in your jurisdiction.
          </p>
          <a
            href="https://github.com/ZaddyAman/BharatLawAI_new"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-400 hover:to-yellow-500 text-black font-semibold rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl"
          >
            View Source Code
          </a>
        </div>
      </div>
    </div>
  )
}

export default AboutPage