"use client";

import { useCallback, useRef, useState, useSyncExternalStore } from "react";

/** The small part of the Web Speech API we use (Chrome and Edge ship it as webkitSpeechRecognition). */
type Recognition = {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
};
type RecognitionConstructor = new () => Recognition;

const getConstructor = (): RecognitionConstructor | undefined => {
  if (typeof window === "undefined") return undefined;
  const speechWindow = window as unknown as {
    SpeechRecognition?: RecognitionConstructor;
    webkitSpeechRecognition?: RecognitionConstructor;
  };
  return speechWindow.SpeechRecognition ?? speechWindow.webkitSpeechRecognition;
};

const noopSubscribe = () => () => {};

/** Voice search. `isSupported` is false on the server and in browsers without speech input. */
export const useSpeech = (onText: (text: string) => void) => {
  const isSupported = useSyncExternalStore(
    noopSubscribe,
    () => Boolean(getConstructor()),
    () => false,
  );
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<Recognition | null>(null);

  const start = useCallback(() => {
    const Constructor = getConstructor();
    if (!Constructor) return;
    const recognition = new Constructor();
    recognition.lang = "en-IN";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onresult = (event) => {
      const text = event.results[0]?.[0]?.transcript;
      if (text) onText(text);
    };
    recognition.onend = () => setIsListening(false);
    recognition.onerror = () => setIsListening(false);
    recognitionRef.current = recognition;
    setIsListening(true);
    recognition.start();
  }, [onText]);

  const stop = useCallback(() => recognitionRef.current?.stop(), []);

  return { isSupported, isListening, start, stop };
};
