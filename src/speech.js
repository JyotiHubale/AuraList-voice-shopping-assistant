/**
 * Speech Recognition Wrapper using browser's native Web Speech API.
 * Recreates instances dynamically on each click to prevent silent failures and hangs.
 */
export class SpeechRecognitionService {
  constructor() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    this.supported = !!SpeechRecognition;
    this.recognition = null;
    this.isListening = false;
  }

  isSupported() {
    return this.supported;
  }

  start(languageCode = 'en-US', callbacks = {}) {
    if (!this.supported) {
      if (callbacks.onError) {
        callbacks.onError('Speech recognition is not supported in this browser. Please use Chrome, Edge, or Safari.');
      }
      return;
    }

    // Stop and clear any existing recognition task
    this.stop();

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    this.recognition = new SpeechRecognition();
    
    // continuous = false is highly reliable for quick verbal commands.
    // The browser automatically stops and returns a final transcript when the user stops speaking.
    this.recognition.continuous = false;
    this.recognition.interimResults = true;
    this.recognition.maxAlternatives = 1;
    this.recognition.lang = languageCode;
    
    this.recognition.onstart = () => {
      this.isListening = true;
      if (callbacks.onStart) callbacks.onStart();
    };

    this.recognition.onend = () => {
      this.isListening = false;
      if (callbacks.onEnd) callbacks.onEnd();
    };

    this.recognition.onerror = (event) => {
      if (event.error === 'no-speech') {
        this.stop();
        if (callbacks.onEnd) callbacks.onEnd();
        return;
      }
      
      let message = 'Speech recognition error: ' + event.error;
      if (event.error === 'not-allowed') {
        message = 'Microphone access denied. Please click the microphone lock icon in your browser address bar and choose "Allow".';
      } else if (event.error === 'network') {
        message = 'Network connection error during speech recognition.';
      }
      
      if (callbacks.onError) {
        callbacks.onError(message);
      }
      this.stop();
    };

    this.recognition.onresult = (event) => {
      let interimTranscript = '';
      let finalTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        const result = event.results[i];
        if (result.isFinal) {
          finalTranscript += result[0].transcript;
        } else {
          interimTranscript += result[0].transcript;
        }
      }

      if (callbacks.onResult) {
        callbacks.onResult({
          interim: interimTranscript.trim(),
          final: finalTranscript.trim()
        });
      }
    };

    try {
      this.recognition.start();
    } catch (e) {
      console.error('Failed to start speech recognition:', e);
      if (callbacks.onError) {
        callbacks.onError('Microphone failed to start. Please check your browser settings.');
      }
    }
  }

  stop() {
    if (this.recognition && this.isListening) {
      try {
        this.recognition.stop();
      } catch (e) {
        console.warn('Speech recognition stop warning:', e);
      }
    }
    this.isListening = false;
  }
}

export const speechService = new SpeechRecognitionService();
