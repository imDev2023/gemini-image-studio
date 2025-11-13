
import React from 'react';
import { Tab } from '../types';
import { Icon } from './Icon';

interface TabsProps {
  activeTab: Tab;
  onTabChange: (tab: Tab) => void;
}

export const Tabs: React.FC<TabsProps> = ({ activeTab, onTabChange }) => {
  const tabs: { id: Tab; label: string, icon: React.ComponentProps<typeof Icon>['name'] }[] = [
    { id: 'generate', label: 'Generate Icons', icon: 'sparkles' },
    { id: 'edit', label: 'Edit Image', icon: 'edit' },
  ];

  return (
    <div className="flex justify-center bg-gray-900/50 border border-gray-700 rounded-full p-1 max-w-sm mx-auto">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onTabChange(tab.id)}
          className={`
            w-full flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium rounded-full transition-colors duration-200
            ${
              activeTab === tab.id
                ? 'bg-blue-600 text-white shadow-md'
                : 'text-gray-300 hover:bg-gray-700/50'
            }
          `}
        >
          <Icon name={tab.icon} className="w-5 h-5" />
          {tab.label}
        </button>
      ))}
    </div>
  );
};

export type { Tab };
