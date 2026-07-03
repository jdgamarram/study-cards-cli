import { useCallback, useState } from "react";

export interface SessionCard {
  id: string;
  question: string;
  answer: string;
}

export interface Feedback {
  correct: boolean;
  correctAnswer: string;
  userAnswer: string;
  feedback: string;
}

export interface SessionProgress {
  current: number;
  total: number;
}

export interface SessionSummary {
  total: number;
  correct: number;
  incorrect: number;
  rounds: number;
  details: Array<{
    cardId: string;
    question: string;
    round1: boolean | null;
    round2: boolean | null;
  }>;
}

export function useSession() {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [currentCard, setCurrentCard] = useState<SessionCard | null>(null);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [progress, setProgress] = useState<SessionProgress | null>(null);
  const [summary, setSummary] = useState<SessionSummary | null>(null);
  const [round, setRound] = useState(1);
  const [sessionComplete, setSessionComplete] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const startSession = useCallback(async () => {
    setLoading(true);
    setError(null);
    setFeedback(null);
    setSummary(null);
    setSessionComplete(false);

    try {
      const res = await fetch("/api/session/start", { method: "POST" });
      if (!res.ok) throw new Error("Error al iniciar sesión");
      const data = await res.json() as {
        sessionId: string;
        currentCard: SessionCard | null;
        round: number;
        progress: SessionProgress;
      };
      setSessionId(data.sessionId);
      setCurrentCard(data.currentCard);
      setRound(data.round);
      setProgress(data.progress);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error desconocido");
    } finally {
      setLoading(false);
    }
  }, []);

  const submitAnswer = useCallback(
    async (answer: string) => {
      if (!sessionId || !currentCard) return;

      setLoading(true);
      setError(null);
      setFeedback(null);

      try {
        const res = await fetch("/api/session/answer", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            sessionId,
            cardId: currentCard.id,
            answer,
          }),
        });

        if (!res.ok) throw new Error("Error al enviar respuesta");
        const data = await res.json() as {
          correct: boolean;
          correctAnswer: string;
          userAnswer: string;
          feedback: string;
          currentCard: SessionCard | null;
          round: number;
          progress: SessionProgress;
          sessionComplete: boolean;
        };

        setFeedback({
          correct: data.correct,
          correctAnswer: data.correctAnswer,
          userAnswer: data.userAnswer,
          feedback: data.feedback,
        });

        if (data.sessionComplete) {
          setSessionComplete(true);
          setCurrentCard(null);

          const summaryRes = await fetch(`/api/session/summary?sessionId=${sessionId}`);
          if (summaryRes.ok) {
            const summaryData = await summaryRes.json() as SessionSummary;
            setSummary(summaryData);
          }
        } else {
          setCurrentCard(data.currentCard);
          setRound(data.round);
          setProgress(data.progress);
        }
      } catch (e) {
        setError(e instanceof Error ? e.message : "Error desconocido");
      } finally {
        setLoading(false);
      }
    },
    [sessionId, currentCard],
  );

  const clearFeedback = useCallback(() => {
    setFeedback(null);
  }, []);

  const reset = useCallback(() => {
    setSessionId(null);
    setCurrentCard(null);
    setFeedback(null);
    setProgress(null);
    setSummary(null);
    setRound(1);
    setSessionComplete(false);
    setLoading(false);
    setError(null);
  }, []);

  return {
    currentCard,
    feedback,
    progress,
    summary,
    round,
    sessionComplete,
    loading,
    error,
    startSession,
    submitAnswer,
    clearFeedback,
    reset,
  };
}
