"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/** The small part of the browser's speech recognition API that we use. */
type RecognitionResult = { isFinal: boolean; 0: { transcript: string } };

type RecognitionEvent = {
  resultIndex: number;
  results: ArrayLike<RecognitionResult>;
};

type Recognition = {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: RecognitionEvent) => void) | null;
  onend: (() => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
};

type RecognitionConstructor = new () => Recognition;

/** Waits this long for the recognizer to hand over its last words after Done is pressed. */
const FINISH_TIMEOUT_MS = 3000;
const TIMER_TICK_MS = 250;
const ANALYSER_FFT_SIZE = 128;

export type VoiceState = "idle" | "starting" | "recording" | "finishing";

type Session = {
  stream: MediaStream;
  context: AudioContext;
  recognition: Recognition;
  /** Final phrases heard so far. */
  phrases: string[];
  startedAt: number;
  timer: number;
  finishTimer: number;
  /** True once Done is pressed: the recognizer is wrapping up and must not restart. */
  stopping: boolean;
  /** True once the session ended (done, closed or failed), so nothing runs twice. */
  ended: boolean;
};

export type VoiceRecorder = {
  state: VoiceState;
  /** Recording or wrapping up: the recording screen is shown. */
  active: boolean;
  supported: boolean;
  /** Whole seconds since recording started. */
  elapsed: number;
  /** Live microphone level source for the waveform. Null when not recording. */
  analyser: AnalyserNode | null;
  start: () => void;
  /** Stop and throw the recording away. */
  close: () => void;
  /** Stop, turn the speech into text and hand it to `onTranscript`. */
  done: () => void;
};

type Options = {
  onTranscript: (text: string) => void;
  onError: (message: string) => void;
};

function getRecognitionConstructor(): RecognitionConstructor | null {
  const speechWindow = window as unknown as {
    SpeechRecognition?: RecognitionConstructor;
    webkitSpeechRecognition?: RecognitionConstructor;
  };
  return (
    speechWindow.SpeechRecognition ??
    speechWindow.webkitSpeechRecognition ??
    null
  );
}

function isSupported(): boolean {
  return (
    typeof navigator.mediaDevices?.getUserMedia === "function" &&
    typeof AudioContext !== "undefined" &&
    getRecognitionConstructor() !== null
  );
}

function describeMicError(error: unknown): string {
  const name = error instanceof DOMException ? error.name : "";
  if (name === "NotAllowedError" || name === "SecurityError") {
    return "Microphone access was blocked. Allow it in your browser settings and try again.";
  }
  if (name === "NotFoundError" || name === "OverconstrainedError") {
    return "No microphone was found on this device.";
  }
  if (name === "NotReadableError" || name === "AbortError") {
    return "The microphone is busy. Close other apps that use it and try again.";
  }
  return "Could not start the microphone. Please try again.";
}

function describeRecognitionError(code: string): string {
  switch (code) {
    case "not-allowed":
    case "service-not-allowed":
      return "Speech recognition was blocked. Allow microphone access and try again.";
    case "audio-capture":
      return "Could not capture audio. Another app may be using the microphone.";
    case "network":
      return "Speech recognition needs an internet connection.";
    default:
      return "Voice input stopped unexpectedly. Please try again.";
  }
}

/** Frees the microphone, the audio graph, the recognizer and the timers of one session. */
function releaseSession(session: Session): void {
  session.ended = true;
  window.clearInterval(session.timer);
  window.clearTimeout(session.finishTimer);
  session.recognition.onresult = null;
  session.recognition.onend = null;
  session.recognition.onerror = null;
  try {
    session.recognition.abort();
  } catch {
    // The recognizer was already stopped.
  }
  for (const track of session.stream.getTracks()) {
    track.stop();
  }
  session.context.close().catch(() => {
    // The audio context was already closed.
  });
}

/**
 * Records from the microphone for the voice screen of the composer.
 * Two real sources run side by side: the microphone level (drives the waveform and is the proof that
 * audio is coming in) and the browser's speech recognition (turns the speech into text).
 * Nothing is simulated: when the microphone or recognition fails, `onError` gets a clear message.
 */
export function useVoiceRecorder({
  onTranscript,
  onError,
}: Options): VoiceRecorder {
  const [state, setState] = useState<VoiceState>("idle");
  const [elapsed, setElapsed] = useState(0);
  const [analyser, setAnalyser] = useState<AnalyserNode | null>(null);
  const [supported, setSupported] = useState(false);

  const stateRef = useRef<VoiceState>("idle");
  const sessionRef = useRef<Session | null>(null);
  const unmountedRef = useRef(false);
  const handlersRef = useRef<Options>({ onError, onTranscript });

  useEffect(() => {
    handlersRef.current = { onError, onTranscript };
  }, [onError, onTranscript]);

  useEffect(() => {
    setSupported(isSupported());
  }, []);

  const updateState = useCallback((next: VoiceState) => {
    stateRef.current = next;
    setState(next);
  }, []);

  /** Ends the session and returns the composer to its normal row. */
  const teardown = useCallback(
    (session: Session) => {
      releaseSession(session);
      if (sessionRef.current === session) {
        sessionRef.current = null;
      }
      setAnalyser(null);
      setElapsed(0);
      updateState("idle");
    },
    [updateState]
  );

  const fail = useCallback(
    (session: Session, message: string) => {
      if (session.ended) {
        return;
      }
      teardown(session);
      handlersRef.current.onError(message);
    },
    [teardown]
  );

  const finish = useCallback(
    (session: Session) => {
      if (session.ended) {
        return;
      }
      const text = session.phrases.join(" ").trim();
      teardown(session);
      if (text) {
        handlersRef.current.onTranscript(text);
      } else {
        handlersRef.current.onError(
          "No speech was picked up. Please try again."
        );
      }
    },
    [teardown]
  );

  const begin = useCallback(async () => {
    if (stateRef.current !== "idle") {
      return;
    }
    const Recognizer = getRecognitionConstructor();
    if (!(Recognizer && isSupported())) {
      handlersRef.current.onError(
        "Voice input is not supported in this browser."
      );
      return;
    }

    updateState("starting");

    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (error) {
      updateState("idle");
      handlersRef.current.onError(describeMicError(error));
      return;
    }

    if (unmountedRef.current) {
      for (const track of stream.getTracks()) {
        track.stop();
      }
      return;
    }

    const context = new AudioContext();
    const level = context.createAnalyser();
    level.fftSize = ANALYSER_FFT_SIZE;
    level.smoothingTimeConstant = 0.7;
    context.createMediaStreamSource(stream).connect(level);
    context.resume().catch(() => {
      // The context keeps running on user gestures. If not, the waveform stays flat, which is accurate.
    });

    const recognition = new Recognizer();
    recognition.continuous = true;
    recognition.interimResults = false;
    recognition.lang = navigator.language || "en-US";

    const session: Session = {
      context,
      ended: false,
      finishTimer: 0,
      phrases: [],
      recognition,
      startedAt: Date.now(),
      stopping: false,
      stream,
      timer: 0,
    };

    recognition.onresult = (event) => {
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) {
          session.phrases.push(result[0].transcript.trim());
        }
      }
    };
    recognition.onerror = (event) => {
      // Silence and our own stop are not failures.
      if (event.error === "no-speech" || event.error === "aborted") {
        return;
      }
      fail(session, describeRecognitionError(event.error));
    };
    recognition.onend = () => {
      if (session.stopping) {
        finish(session);
        return;
      }
      // Browsers end long sessions on their own. Keep listening until the person presses Done or Close.
      try {
        recognition.start();
      } catch {
        fail(session, describeRecognitionError("unknown"));
      }
    };

    try {
      recognition.start();
    } catch {
      releaseSession(session);
      updateState("idle");
      handlersRef.current.onError(describeRecognitionError("unknown"));
      return;
    }

    session.timer = window.setInterval(() => {
      setElapsed(Math.floor((Date.now() - session.startedAt) / 1000));
    }, TIMER_TICK_MS);

    sessionRef.current = session;
    setElapsed(0);
    setAnalyser(level);
    updateState("recording");
  }, [fail, finish, updateState]);

  const start = useCallback(() => {
    void begin();
  }, [begin]);

  const close = useCallback(() => {
    const session = sessionRef.current;
    if (session) {
      teardown(session);
    }
  }, [teardown]);

  const done = useCallback(() => {
    const session = sessionRef.current;
    if (!session || stateRef.current !== "recording") {
      return;
    }
    session.stopping = true;
    updateState("finishing");
    window.clearInterval(session.timer);
    // If the recognizer never reports back, use what was heard so far instead of hanging.
    session.finishTimer = window.setTimeout(() => {
      finish(session);
    }, FINISH_TIMEOUT_MS);
    try {
      session.recognition.stop();
    } catch {
      finish(session);
    }
  }, [finish, updateState]);

  // Leaving the page or closing the composer must never leave the microphone on.
  useEffect(() => {
    unmountedRef.current = false;
    return () => {
      unmountedRef.current = true;
      const session = sessionRef.current;
      if (session) {
        releaseSession(session);
        sessionRef.current = null;
      }
    };
  }, []);

  return {
    active: state === "recording" || state === "finishing",
    analyser,
    close,
    done,
    elapsed,
    start,
    state,
    supported,
  };
}
