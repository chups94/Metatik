import React from 'react';

export default function PrivacyPolicy() {
  return (
    <div className="min-h-screen bg-black text-white p-8 md:p-20 font-sans">
      <div className="max-w-3xl mx-auto space-y-6">
        <h1 className="text-4xl font-bold mb-8 text-neon-green">Privacy Policy</h1>
        <p className="text-gray-400">Last updated: April 2026</p>
        
        <h2 className="text-2xl font-semibold mt-6">1. Information We Collect</h2>
        <p className="text-gray-300">
          When you use AutoZoom AI and connect your social media accounts via OAuth (e.g., TikTok Login Kit), we collect basic profile information (such as your display name and avatar) necessary to provide the service. We do not store your passwords.
        </p>

        <h2 className="text-2xl font-semibold mt-6">2. How We Use Your Information</h2>
        <p className="text-gray-300">
          We use the collected information solely to provide the video generation and automated posting services you requested. Your tokens are securely stored and used only to authorize API requests on your behalf.
        </p>

        <h2 className="text-2xl font-semibold mt-6">3. Data Sharing</h2>
        <p className="text-gray-300">
          We do not sell, trade, or otherwise transfer your personally identifiable information to outside parties. Videos generated are sent directly to the requested third-party API (TikTok) via secure endpoints.
        </p>
      </div>
    </div>
  );
}