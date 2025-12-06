"use client";

import { useState, useEffect } from 'react';

export function useSettings() {
  const [apiKey, setApiKey] = useState<string>('');

  useEffect(() => {
    const savedApiKey = localStorage.getItem('ai-api-key');
    if (savedApiKey) {
      setApiKey(savedApiKey);
    }
  }, []);

  const saveApiKey = (key: string) => {
    setApiKey(key);
    localStorage.setItem('ai-api-key', key);
  };

  const clearApiKey = () => {
    setApiKey('');
    localStorage.removeItem('ai-api-key');
  };

  return {
    apiKey,
    saveApiKey,
    clearApiKey,
  };
}