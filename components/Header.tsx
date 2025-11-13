
import React, { useState } from 'react';
import { Icon } from './Icon';
import { UserMenu } from './UserMenu';
import { AuthModal } from './AuthModal';
import { PricingModal } from './PricingModal';
import { useAuth } from '../contexts/AuthContext';

export const Header: React.FC = () => {
  const { user, profile } = useAuth();
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showPricingModal, setShowPricingModal] = useState(false);
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');

  const handleAuthClick = (mode: 'signin' | 'signup') => {
    setAuthMode(mode);
    setShowAuthModal(true);
  };

  const handleSwitchMode = () => {
    setAuthMode(authMode === 'signin' ? 'signup' : 'signin');
  };

  return (
    <>
      <header className="animate-slideInDown">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-gradient-to-br from-blue-500/20 to-purple-500/20 border border-blue-400/30 rounded-full shadow-lg backdrop-blur-sm">
              <Icon name="logo" className="w-8 h-8 text-blue-400" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400 tracking-tight">
                Gemini Image Studio
              </h1>
              <p className="mt-1 text-sm text-gray-400 hidden sm:block">
                AI-Powered Image Generation & Editing
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {!user && (
              <a
                href="#pricing"
                className="px-4 py-2 text-sm font-medium text-white hover:text-blue-400 transition-colors"
              >
                Pricing
              </a>
            )}
            {user ? (
              <>
                {profile && profile.account_tier === 'paid' && (
                  <div className="flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-yellow-500/20 to-orange-500/20 border border-yellow-500/50 rounded-full shadow-lg">
                    <Icon name="sparkles" className="w-4 h-4 text-yellow-400" />
                    <span className="text-sm font-semibold text-yellow-400">PRO</span>
                  </div>
                )}
                {profile && profile.account_tier === 'free' && (
                  <button
                    onClick={() => setShowPricingModal(true)}
                    className="px-4 py-2 text-sm font-medium bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white rounded-lg transition-all duration-200 shadow-lg flex items-center gap-2"
                  >
                    <Icon name="sparkles" className="w-4 h-4" />
                    Upgrade to Pro
                  </button>
                )}
                <UserMenu onUpgradeClick={() => setShowPricingModal(true)} />
              </>
            ) : (
              <div className="flex gap-2">
                <button
                  onClick={() => handleAuthClick('signin')}
                  className="px-4 py-2 text-sm font-medium text-white hover:text-gray-200 transition-colors"
                >
                  Sign In
                </button>
                <button
                  onClick={() => handleAuthClick('signup')}
                  className="px-4 py-2 text-sm font-medium bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 text-white rounded-lg transition-all duration-200 shadow-lg"
                >
                  Sign Up
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        mode={authMode}
        onSwitchMode={handleSwitchMode}
      />

      {user && showPricingModal && (
        <PricingModal
          isOpen={showPricingModal}
          onClose={() => setShowPricingModal(false)}
          userId={user.id}
        />
      )}
    </>
  );
};
