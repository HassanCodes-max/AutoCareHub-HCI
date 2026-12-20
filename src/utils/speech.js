// "Voice assistance" demonstration. Uses the browser's built-in Web Speech API
// (free, no external service). If the browser does not support it, nothing happens.

export function isSpeechSupported() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function speak(text) {
  if (!isSpeechSupported() || !text) return false;
  window.speechSynthesis.cancel(); // stop any previous sentence first
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'en-US';
  utterance.rate = 1;
  window.speechSynthesis.speak(utterance);
  return true;
}

export function stopSpeaking() {
  if (isSpeechSupported()) window.speechSynthesis.cancel();
}
