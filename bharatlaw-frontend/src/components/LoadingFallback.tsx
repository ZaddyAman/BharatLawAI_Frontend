import React from 'react';

export const LoadingFallback: React.FC = () => (
  <div className="min-h-screen flex items-center justify-center bg-black">
    <div className="text-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
      <p className="text-white">Loading BharatLaw AI...</p>
    </div>
  </div>
);