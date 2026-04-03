import React from 'react';

export default function TermsOfService() {
  return (
    <div className="min-h-screen bg-black text-white p-8 md:p-20 font-sans">
      <div className="max-w-3xl mx-auto space-y-6">
        <h1 className="text-4xl font-bold mb-8 text-neon-green">Terms of Service</h1>
        <p className="text-gray-400">Last updated: April 2026</p>
        
        <h2 className="text-2xl font-semibold mt-6">1. Acceptance of Terms</h2>
        <p className="text-gray-300">
          By accessing and using AutoZoom AI, you accept and agree to be bound by the terms and provision of this agreement.
        </p>

        <h2 className="text-2xl font-semibold mt-6">2. Description of Service</h2>
        <p className="text-gray-300">
          AutoZoom AI provides AI-powered video generation tools. We integrate with third-party APIs (such as TikTok's Content Posting API) to allow users to directly publish their generated content.
        </p>

        <h2 className="text-2xl font-semibold mt-6">3. User Conduct</h2>
        <p className="text-gray-300">
          You agree not to use the service to generate illegal, harmful, or offensive content. You are solely responsible for the content you publish to your connected social media accounts.
        </p>
        
        <h2 className="text-2xl font-semibold mt-6">4. Termination</h2>
        <p className="text-gray-300">
          We reserve the right to terminate or suspend access to our service immediately, without prior notice, for conduct that we believe violates these Terms.
        </p>
      </div>
    </div>
  );
}