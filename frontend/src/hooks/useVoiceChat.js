import { useCallback, useEffect, useRef, useState } from "react";

function stripMarkdownForSpeech(text = "") {
  return String(text)
    .replace(/```[\s\S]*?```/g, " Code block omitted. ")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[#*_~>|]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function useVoiceChat({ onTranscript } = {}) {
  const [isListening, setIsListening] = useState(false);
  const [voiceError, setVoiceError] = useState("");
  const [speakingMessageId, setSpeakingMessageId] = useState(null);

  const recognitionRef = useRef(null);
  const onTranscriptRef = useRef(onTranscript);
  onTranscriptRef.current = onTranscript;

  const sttSupported =
    typeof window !== "undefined" &&
    Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);

  const ttsSupported =
    typeof window !== "undefined" &&
    "speechSynthesis" in window &&
    typeof window.SpeechSynthesisUtterance !== "undefined";

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore
      }
      if (ttsSupported) {
        window.speechSynthesis.cancel();
      }
    };
  }, [ttsSupported]);

  const stopListening = useCallback(() => {
    try {
      recognitionRef.current?.stop();
    } catch {
      // ignore
    }
    setIsListening(false);
  }, []);

  const startListening = useCallback(() => {
    if (!sttSupported) {
      setVoiceError("Voice input is not supported in this browser.");
      return;
    }

    setVoiceError("");
    if (isListening) {
      stopListening();
      return;
    }

    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = "en-IN";
      recognition.interimResults = true;
      recognition.continuous = false;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        setIsListening(true);
        setVoiceError("");
      };

      recognition.onresult = (event) => {
        let finalText = "";
        let interimText = "";
        for (let i = event.resultIndex; i < event.results.length; i += 1) {
          const transcript = event.results[i][0]?.transcript || "";
          if (event.results[i].isFinal) {
            finalText += transcript;
          } else {
            interimText += transcript;
          }
        }
        const combined = (finalText || interimText).trim();
        if (combined && onTranscriptRef.current) {
          onTranscriptRef.current(combined, Boolean(finalText));
        }
      };

      recognition.onerror = (event) => {
        setIsListening(false);
        if (event.error === "not-allowed" || event.error === "service-not-allowed") {
          setVoiceError("Microphone permission was denied. Allow microphone access to use voice input.");
        } else if (event.error === "no-speech") {
          setVoiceError("No speech detected. Please try speaking again.");
        } else if (event.error !== "aborted") {
          setVoiceError("Could not capture audio. You can continue typing normally.");
        }
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      setIsListening(false);
      setVoiceError("Unable to start microphone recognition.");
    }
  }, [isListening, stopListening, sttSupported]);

  const stopSpeaking = useCallback(() => {
    if (!ttsSupported) return;
    window.speechSynthesis.cancel();
    setSpeakingMessageId(null);
  }, [ttsSupported]);

  const speakText = useCallback(
    (messageId, text) => {
      if (!ttsSupported) return;

      if (speakingMessageId === messageId) {
        stopSpeaking();
        return;
      }

      window.speechSynthesis.cancel();
      const cleaned = stripMarkdownForSpeech(text);
      if (!cleaned) return;

      const utterance = new window.SpeechSynthesisUtterance(cleaned);
      utterance.lang = "en-IN";
      utterance.rate = 1;
      utterance.pitch = 1;

      utterance.onend = () => setSpeakingMessageId(null);
      utterance.onerror = () => setSpeakingMessageId(null);

      setSpeakingMessageId(messageId);
      window.speechSynthesis.speak(utterance);
    },
    [speakingMessageId, stopSpeaking, ttsSupported]
  );

  return {
    sttSupported,
    ttsSupported,
    isListening,
    voiceError,
    clearVoiceError: () => setVoiceError(""),
    startListening,
    stopListening,
    speakingMessageId,
    speakText,
    stopSpeaking,
  };
}

