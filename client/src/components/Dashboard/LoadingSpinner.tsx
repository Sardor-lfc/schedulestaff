import React from 'react';

/**
 * LoadingSpinner Component
 * A reusable loading spinner component used as a fallback for lazy-loaded components
 */
const LoadingSpinner: React.FC = () => {
  return (
    <div className="flex items-center justify-center min-h-[400px] w-full">
      <div className="text-center">
        {/* Spinner */}
        <div className="relative inline-block">
          <div className="w-16 h-16 border-4 border-blue-200 dark:border-blue-900 border-t-blue-600 dark:border-t-blue-400 rounded-full animate-spin"></div>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-8 h-8 border-4 border-transparent border-t-blue-400 dark:border-t-blue-300 rounded-full animate-spin" style={{ animationDirection: 'reverse', animationDuration: '0.8s' }}></div>
          </div>
        </div>

        {/* Loading Text */}
        <div className="mt-6 space-y-2">
          <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300 animate-pulse">
            Loading...
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Please wait while we load the content
          </p>
        </div>

        {/* Loading Bar */}
        <div className="mt-4 w-48 mx-auto">
          <div className="h-1 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-blue-500 to-blue-600 rounded-full animate-loading-bar"></div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes loading-bar {
          0% {
            transform: translateX(-100%);
          }
          50% {
            transform: translateX(0%);
          }
          100% {
            transform: translateX(100%);
          }
        }

        .animate-loading-bar {
          animation: loading-bar 1.5s ease-in-out infinite;
          width: 50%;
        }
      `}</style>
    </div>
  );
};

export default LoadingSpinner;
