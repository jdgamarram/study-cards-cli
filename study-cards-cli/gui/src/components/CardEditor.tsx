import { useState } from "react";
import type { CardData } from "../hooks/useCards";
import "./CardEditor.css";

interface CardEditorProps {
  card: CardData | null;
  onSave: (question: string, answer: string) => void;
  onCancel: () => void;
}

export function CardEditor({ card, onSave, onCancel }: CardEditorProps) {
  const [question, setQuestion] = useState(card?.question ?? "");
  const [answer, setAnswer] = useState(card?.answer ?? "");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!question.trim() || !answer.trim()) return;
    onSave(question.trim(), answer.trim());
  }

  return (
    <div className="card-editor-overlay">
      <form className="card-editor" onSubmit={handleSubmit}>
        <h2 className="card-editor-title">
          {card ? "Editar Carta" : "Nueva Carta"}
        </h2>
        <label className="card-editor-label">
          Pregunta
          <input
            className="card-editor-input"
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            autoFocus
          />
        </label>
        <label className="card-editor-label">
          Respuesta
          <textarea
            className="card-editor-textarea"
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            rows={3}
          />
        </label>
        <div className="card-editor-actions">
          <button type="submit" className="card-editor-btn card-editor-btn--save">
            Guardar
          </button>
          <button type="button" className="card-editor-btn card-editor-btn--cancel" onClick={onCancel}>
            Cancelar
          </button>
        </div>
      </form>
    </div>
  );
}
