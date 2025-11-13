import React from 'react';
import { Icon } from './Icon';

interface LowCreditBannerProps {
  creditsRemaining: number;
  onUpgradeClick: () => void;
}

export const LowCreditBanner: React.FC<LowCreditBannerProps> = ({ creditsRemaining, onUpgradeClick }) => {
  // Show banner when user has 10 or fewer credits
  if (creditsRemaining > 10) {
    return null;
  }

  const isUrgent = creditsRemaining <= 5;

  return (
    <div
      className={`mb-6 p-4 rounded-lg border ${
        isUrgent
          ? 'bg-red-500/10 border-red-500/30'
          : 'bg-yellow-500/10 border-yellow-500/30'
      } animate-fadeIn`}
    >
      <div className="flex items-start gap-3">
        <div className={`mt-0.5 ${isUrgent ? 'text-red-400' : 'text-yellow-400'}`}>
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
        </div>
        <div className="flex-1">
          <h4 className={`text-sm font-semibold mb-1 ${isUrgent ? 'text-red-400' : 'text-yellow-400'}`}>
            {isUrgent ? 'Almost out of credits!' : 'Running low on credits'}
          </h4>
          <p className="text-sm text-gray-300 mb-3">
            You have {creditsRemaining} {creditsRemaining === 1 ? 'credit' : 'credits'} remaining.
            {isUrgent ? ' Upgrade now to keep creating!' : ' Upgrade to Pro for 500 credits/month.'}
          </p>
          <button
            onClick={onUpgradeClick}
            className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white text-sm font-semibold px-4 py-2 rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl"
          >
            <Icon name="sparkles" className="w-4 h-4" />
            Upgrade to Pro
          </button>
        </div>
        <button
          onClick={(e) => {
            const banner = (e.target as HTMLElement).closest('[data-banner]');
            if (banner) {
              banner.classList.add('hidden');
            }
          }}
          className="text-gray-400 hover:text-white transition-colors"
          aria-label="Dismiss"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  );
};
