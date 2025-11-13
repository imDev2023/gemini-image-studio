
import React from 'react';

export const Footer: React.FC = () => {
  return (
    <footer className="mt-16 py-6 text-center border-t border-gray-800">
      <p className="text-gray-400 text-sm">
        Powered by{' '}
        <a
          href="https://ai.google.dev/gemini-api"
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-400 hover:text-blue-300 transition-colors"
        >
          Google Gemini AI
        </a>
      </p>
      <p className="text-gray-500 text-xs mt-2">
        © 2025 Gemini Image Studio. All rights reserved.
      </p>
    </footer>
  );
};
