import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Icon } from './Icon';

interface UserMenuProps {
  onUpgradeClick?: () => void;
}

export const UserMenu: React.FC<UserMenuProps> = ({ onUpgradeClick }) => {
  const { user, profile, signOut } = useAuth();
  const [isOpen, setIsOpen] = useState(false);

  if (!user || !profile) return null;

  const handleSignOut = async () => {
    try {
      await signOut();
      setIsOpen(false);
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  const getAccountBadge = () => {
    if (profile.account_tier === 'paid') {
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gradient-to-r from-yellow-500/20 to-yellow-600/20 text-yellow-400 border border-yellow-500/30">
          PRO
        </span>
      );
    }
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-700 text-gray-300">
        FREE
      </span>
    );
  };

  const getStatusColor = () => {
    switch (profile.account_status) {
      case 'active':
        return 'text-green-400';
      case 'cancelling':
        return 'text-yellow-400';
      case 'cancelled':
        return 'text-red-400';
      default:
        return 'text-gray-400';
    }
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-3 px-4 py-2 bg-gray-800/50 hover:bg-gray-800 border border-gray-700 rounded-lg transition-all duration-200"
      >
        <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-semibold text-sm">
          {profile.email[0].toUpperCase()}
        </div>
        <div className="text-left hidden sm:block">
          <div className="text-sm font-medium text-white flex items-center gap-2">
            Account
            {getAccountBadge()}
          </div>
          <div className="text-xs text-gray-400">
            {profile.credits_remaining} credits
          </div>
        </div>
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-10"
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute right-0 mt-2 w-72 bg-gray-800 border border-gray-700 rounded-lg shadow-xl z-20 overflow-hidden animate-fadeIn">
            <div className="p-4 border-b border-gray-700 bg-gray-800/50">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold text-lg">
                  {profile.email[0].toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white truncate">
                    {profile.email}
                  </p>
                  <p className={`text-xs ${getStatusColor()} capitalize`}>
                    {profile.account_status}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-400">Account Tier</p>
                  <p className="text-sm font-medium text-white capitalize">
                    {profile.account_tier}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-gray-400">Credits</p>
                  <p className="text-sm font-semibold text-blue-400">
                    {profile.credits_remaining}
                  </p>
                </div>
              </div>
            </div>

            <div className="p-2">
              {profile.account_tier === 'free' && onUpgradeClick && (
                <button
                  onClick={() => {
                    onUpgradeClick();
                    setIsOpen(false);
                  }}
                  className="w-full text-left px-4 py-3 text-sm text-white hover:bg-gray-700/50 rounded-lg transition-colors flex items-center gap-2"
                >
                  <Icon name="sparkles" className="w-4 h-4 text-blue-400" />
                  <span>Upgrade to Pro</span>
                </button>
              )}

              <button
                onClick={handleSignOut}
                className="w-full text-left px-4 py-3 text-sm text-red-400 hover:bg-gray-700/50 rounded-lg transition-colors flex items-center gap-2"
              >
                <Icon name="close" className="w-4 h-4" />
                Sign Out
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
