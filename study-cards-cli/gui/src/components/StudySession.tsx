import { type FormEvent, type KeyboardEvent, useRef, useState } from "react";
import type { CardData } from "../hooks/useCards";
import type { Feedback, SessionProgress } from "../hooks/useSession";
import "./StudySession.css";

interface StudySessionProps {
  card: CardData;
  feedback: Feedback | null;
  progress: SessionProgress;
  round: number;
  loading: boolean;
  sessionComplete: boolean;
  onSubmit: (answer: string) => void;
  onNextQuestion: () => void;
}

export function StudySession({ card, feedback, progress, round, loading, onSubmit, onNextQuestion }: StudySessionProps) {
  const [answer, setAnswer] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!answer.trim() || loading) return;
    onSubmit(answer.trim());
    setAnswer("");
  }

  function handleKeyDown(e: KeyboardEvent) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  }

  if (feedback) {
    return (
      <div className="study-session">
        <div className={`study-session__feedback ${feedback.correct ? "study-session__feedback--correct" : "study-session__feedback--incorrect"}`}>
          <p className="study-session__feedback-text">{feedback.feedback}</p>
          {!feedback.correct && (
            <p className="study-session__correct-answer">
              Respuesta correcta: <strong>{feedback.correctAnswer}</strong>
            </p>
          )}
          <p className="study-session__your-answer">
            Tu respuesta: <em>{feedback.userAnswer}</em>
          </p>
        </div>
        <button className="study-session__next-btn" onClick={onNextQuestion}>
          Siguiente
        </button>
      </div>
    );
  }

  return (
    <div className="study-session">
      <div className="study-session__progress">
        Ronda {round} — {progress.current} / {progress.total}
      </div>

      <div className="study-session__card" role="region" aria-label="Pregunta actual">
        <p className="study-session__question">{card.question}</p>
      </div>

      <form className="study-session__form" onSubmit={handleSubmit}>
        <label htmlFor="answer-input" className="study-session__label">
          Tu respuesta:
        </label>
        <input
          id="answer-input"
          ref={inputRef}
          className="study-session__input"
          type="text"
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={loading}
          autoFocus
          placeholder="Escribe tu respuesta..."
          aria-label="Escribe tu respuesta"
        />
        <button
          className="study-session__submit"
          type="submit"
          disabled={!answer.trim() || loading}
        >
          {loading ? "Enviando..." : "Enviar"}
        </button>
      </form>
    </div>
  );
}
