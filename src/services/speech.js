// src/services/speech.js
import { Platform } from 'react-native';

let VoiceModule = null;
if (Platform.OS !== 'web') {
  try {
    VoiceModule = require('@react-native-voice/voice').default;
  } catch (e) {
    // If not available (Expo managed without prebuild), functions below will throw instructive error.
    VoiceModule = null;
  }
}

export function startListening({ onResult, onError, lang = 'en-US' } = {}) {
  if (Platform.OS === 'web') {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      onError && onError(new Error('SpeechRecognition not supported in this browser.'));
      return () => {};
    }
    const rec = new SpeechRecognition();
    rec.lang = lang;
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onresult = (e) => {
      const text = e.results[0][0].transcript;
      onResult && onResult(text);
      rec.stop();
    };
    rec.onerror = (e) => onError && onError(e);
    rec.start();
    return () => rec.stop();
  } else {
    if (!VoiceModule) {
      const err = new Error('react-native-voice is not installed or available. For Expo-managed apps you must prebuild or use a custom dev client. See README.');
      onError && onError(err);
      throw err;
    }
    // wire events
    VoiceModule.onSpeechResults = (e) => {
      const value = e?.value && e.value[0];
      onResult && onResult(value);
    };
    VoiceModule.onSpeechError = (e) => {
      onError && onError(e);
    };
    VoiceModule.start(lang);
    // return stop function
    return async () => {
      try { await VoiceModule.stop(); } catch (e) {}
    };
  }
}
