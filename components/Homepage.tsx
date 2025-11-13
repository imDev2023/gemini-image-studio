import React, { useState } from 'react';
import { Icon } from './Icon';
import { AuthModal } from './AuthModal';
import { PricingSection } from './PricingSection';

export const Homepage: React.FC = () => {
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signup');

  const handleGetStarted = () => {
    setAuthMode('signup');
    setShowAuthModal(true);
  };

  const handleSwitchMode = () => {
    setAuthMode(authMode === 'signin' ? 'signup' : 'signin');
  };

  return (
    <>
      <div className="text-center py-16 px-4">
        {/* Hero Section */}
        <div className="max-w-4xl mx-auto mb-16">
          <div className="mb-8 animate-fadeIn">
            <div className="inline-flex p-4 bg-gradient-to-br from-blue-500/20 to-purple-500/20 border border-blue-400/30 rounded-2xl shadow-2xl backdrop-blur-sm mb-6">
              <Icon name="sparkles" className="w-16 h-16 text-blue-400" />
            </div>
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold mb-6 animate-slideInDown">
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400">
              Transform Your Images
            </span>
            <br />
            <span className="text-white">with AI Magic</span>
          </h1>

          <p className="text-xl text-gray-400 mb-8 max-w-2xl mx-auto animate-fadeIn">
            Generate stunning icon variations and edit images with AI-powered tools.
            Create professional designs in seconds.
          </p>

          <button
            onClick={handleGetStarted}
            className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold px-8 py-4 rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl hover:scale-105 text-lg"
          >
            Get Started Free
            <Icon name="sparkles" className="w-5 h-5" />
          </button>

          <p className="text-sm text-gray-500 mt-4">
            No credit card required • 50 free generations
          </p>
        </div>

        {/* Features Grid */}
        <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-8 mb-16">
          <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-2xl p-8 text-left hover:border-blue-500/50 transition-all duration-300 hover:transform hover:scale-105">
            <div className="w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center mb-4">
              <Icon name="sparkles" className="w-6 h-6 text-blue-400" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Icon Generation</h3>
            <p className="text-gray-400">
              Upload any image and instantly generate 2 unique icon variations in different styles:
              modern flat and minimalist line art.
            </p>
          </div>

          <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-2xl p-8 text-left hover:border-purple-500/50 transition-all duration-300 hover:transform hover:scale-105">
            <div className="w-12 h-12 bg-purple-500/20 rounded-lg flex items-center justify-center mb-4">
              <Icon name="edit" className="w-6 h-6 text-purple-400" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">AI Image Editing</h3>
            <p className="text-gray-400">
              Transform your images with simple text prompts. Add, remove, or modify
              elements using advanced AI-powered editing capabilities.
            </p>
          </div>
        </div>

        {/* Stats Section */}
        <div className="max-w-4xl mx-auto grid grid-cols-3 gap-8 py-12 border-y border-gray-800">
          <div>
            <div className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400 mb-2">
              50
            </div>
            <div className="text-gray-400 text-sm">Free Generations</div>
          </div>
          <div>
            <div className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400 mb-2">
              2
            </div>
            <div className="text-gray-400 text-sm">Icon Styles</div>
          </div>
          <div>
            <div className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400 mb-2">
              ∞
            </div>
            <div className="text-gray-400 text-sm">Possibilities</div>
          </div>
        </div>

        {/* Pricing Section */}
        <PricingSection />

        {/* CTA Section */}
        <div className="mt-16 max-w-3xl mx-auto bg-gradient-to-r from-blue-600/10 to-purple-600/10 border border-blue-500/20 rounded-2xl p-8">
          <h2 className="text-2xl font-bold text-white mb-4">Ready to create amazing images?</h2>
          <p className="text-gray-400 mb-6">
            Join thousands of creators using AI to transform their images
          </p>
          <button
            onClick={handleGetStarted}
            className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold px-6 py-3 rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl"
          >
            Start Creating Now
            <Icon name="sparkles" className="w-5 h-5" />
          </button>
        </div>
      </div>

      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        mode={authMode}
        onSwitchMode={handleSwitchMode}
      />
    </>
  );
};
