"use client";

import React, { useEffect, useState } from "react";

import { auth } from "@/utils/firebase";

export default function FirebaseTest() {
  const [status, setStatus] = useState<string>("Checking...");
  const [config, setConfig] = useState<any>(null);

  useEffect(() => {
    try {
      // Check if Firebase is initialized
      if (auth) {
        setStatus("✅ Firebase initialized");
        setConfig({
          apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY
            ? "Set ✓"
            : "Missing ✗",
          authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN
            ? "Set ✓"
            : "Missing ✗",
          projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID
            ? "Set ✓"
            : "Missing ✗",
          appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID
            ? "Set ✓"
            : "Missing ✗",
        });
      } else {
        setStatus("❌ Firebase not initialized");
      }
    } catch (error: any) {
      setStatus(`❌ Error: ${error.message}`);
    }
  }, []);

  return (
    <div className="fixed bottom-4 right-4 bg-black/90 border border-neutral-700 rounded-lg p-4 text-white text-xs max-w-xs z-50">
      <h3 className="font-bold mb-2">Firebase Status</h3>
      <p className="mb-2">{status}</p>
      {config && (
        <div className="space-y-1">
          <p>API Key: {config.apiKey}</p>
          <p>Auth Domain: {config.authDomain}</p>
          <p>Project ID: {config.projectId}</p>
          <p>App ID: {config.appId}</p>
        </div>
      )}
    </div>
  );
}
