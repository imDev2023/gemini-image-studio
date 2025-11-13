import React, { useState } from 'react';
import { Modal } from './Modal';
import { Icon } from './Icon';
import { createCheckoutSession, redirectToCheckout } from '../services/stripeService';

interface PricingModalProps {
  isOpen: boolean;
  onClose: () => void;
  userId: string;
}

export const PricingModal: React.FC<PricingModalProps> = ({ isOpen, onClose, userId }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handlePurchase = async () => {
    setLoading(true);
    setError(null);

    try {
      const priceId = import.meta.env.VITE_STRIPE_PRICE_ID_500;

      if (!priceId || priceId === 'price_xxx_500_credits') {
        throw new Error('Stripe Price ID not configured. Please add VITE_STRIPE_PRICE_ID_500 to .env.local');
      }

      const { url } = await createCheckoutSession(userId, 500, priceId);
      redirectToCheckout(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to start checkout');
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <div className="text-center space-y-6">
        <div className="mx-auto w-16 h-16 bg-gradient-to-br from-blue-500/20 to-purple-500/20 border border-blue-400/30 rounded-2xl flex items-center justify-center">
          <Icon name="sparkles" className="w-8 h-8 text-blue-400" />
        </div>

        <h2 className="text-2xl font-bold text-white">Get More Credits</h2>

        <p className="text-gray-400">
          Upgrade your account to generate more amazing images
        </p>

        {/* Pricing Cards */}
        <div className="grid md:grid-cols-2 gap-4 mt-8">
          {/* Free Plan */}
          <div className="bg-gray-800/50 border border-gray-700 rounded-xl p-6 text-left">
            <div className="text-gray-400 text-sm font-semibold uppercase mb-2">Free</div>
            <div className="text-3xl font-bold text-white mb-1">$0</div>
            <div className="text-gray-400 text-sm mb-4">Perfect to get started</div>

            <div className="space-y-3 mb-6">
              <div className="flex items-center gap-2 text-gray-300">
                <div className="w-5 h-5 rounded-full bg-green-500/20 flex items-center justify-center">
                  <svg className="w-3 h-3 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <span className="text-sm">50 image generations</span>
              </div>
              <div className="flex items-center gap-2 text-gray-300">
                <div className="w-5 h-5 rounded-full bg-green-500/20 flex items-center justify-center">
                  <svg className="w-3 h-3 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <span className="text-sm">All features</span>
              </div>
            </div>

            <div className="px-4 py-2 bg-gray-700/50 rounded-lg text-gray-400 text-center text-sm font-medium">
              Current Plan
            </div>
          </div>

          {/* Paid Plan */}
          <div className="bg-gradient-to-br from-blue-600/20 to-purple-600/20 border-2 border-blue-500 rounded-xl p-6 text-left relative">
            <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
              <span className="bg-gradient-to-r from-blue-600 to-purple-600 text-white text-xs font-bold px-3 py-1 rounded-full">
                BEST VALUE
              </span>
            </div>

            <div className="text-blue-400 text-sm font-semibold uppercase mb-2">Pro</div>
            <div className="text-3xl font-bold text-white mb-1">
              $19.99
              <span className="text-lg text-gray-400">/mo</span>
            </div>
            <div className="text-gray-300 text-sm mb-4">Monthly subscription</div>

            <div className="space-y-3 mb-6">
              <div className="flex items-center gap-2 text-white">
                <div className="w-5 h-5 rounded-full bg-blue-500/30 flex items-center justify-center">
                  <svg className="w-3 h-3 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <span className="text-sm font-semibold">500 credits/month</span>
              </div>
              <div className="flex items-center gap-2 text-white">
                <div className="w-5 h-5 rounded-full bg-blue-500/30 flex items-center justify-center">
                  <svg className="w-3 h-3 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <span className="text-sm">Renews automatically</span>
              </div>
              <div className="flex items-center gap-2 text-white">
                <div className="w-5 h-5 rounded-full bg-blue-500/30 flex items-center justify-center">
                  <svg className="w-3 h-3 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <span className="text-sm">Cancel anytime</span>
              </div>
            </div>

            <button
              onClick={handlePurchase}
              disabled={loading}
              className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold px-4 py-3 rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Processing...' : 'Purchase Now'}
            </button>
          </div>
        </div>

        {error && (
          <div className="mt-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm">
            {error}
          </div>
        )}

        <button
          onClick={onClose}
          disabled={loading}
          className="text-gray-400 hover:text-white transition-colors text-sm"
        >
          Maybe later
        </button>
      </div>
    </Modal>
  );
};
