
import React from 'react';

interface SpinnerProps {
  title?: string;
  subtitle?: string;
  showDots?: boolean;
}

export const Spinner: React.FC<SpinnerProps> = ({
  title = "Generating your images...",
  subtitle = "This may take a few moments",
  showDots = true
}) => {
  return (
    <div className="flex flex-col justify-center items-center py-16 animate-fadeIn">
      <div className="relative">
        <svg
          className="animate-spin h-16 w-16 text-blue-500"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          ></circle>
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          ></path>
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="h-8 w-8 bg-blue-500/20 rounded-full animate-pulse"></div>
        </div>
      </div>
      {(title || subtitle) && (
        <div className="mt-6 text-center">
          {title && <p className="text-lg font-semibold text-gray-200">{title}</p>}
          {subtitle && <p className="text-sm text-gray-400 mt-2">{subtitle}</p>}
        </div>
      )}
      {showDots && (
        <div className="flex gap-2 mt-4">
          <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" style={{ animationDelay: '0ms' }}></div>
          <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" style={{ animationDelay: '150ms' }}></div>
          <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" style={{ animationDelay: '300ms' }}></div>
        </div>
      )}
    </div>
  );
};
