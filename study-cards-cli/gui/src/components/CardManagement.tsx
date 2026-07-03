import { useCallback, useState } from "react";
import type { CardData } from "../hooks/useCards";
import { CardEditor } from "./CardEditor";
import "./CardManagement.css";

interface CardManagementProps {
  cards: CardData[];
  onReload: () => void;
  onBack: () => void;
}

export function CardManagement({ cards, onReload, onBack }: CardManagementProps) {
  const [editing, setEditing] = useState<CardData | null>(null);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSave = useCallback(async (question: string, answer: string, cardId?: string) => {
    setError(null);
    try {
      if (cardId) {
        const res = await fetch(`/api/cards/${cardId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ question, answer }),
        });
        if (!res.ok) throw new Error("Error al actualizar carta");
      } else {
        const res = await fetch("/api/cards", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ question, answer }),
        });
        if (!res.ok) throw new Error("Error al crear carta");
      }
      setEditing(null);
      setCreating(false);
      onReload();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error desconocido");
    }
  }, [onReload]);

  const handleDelete = useCallback(async (cardId: string) => {
    setError(null);
    try {
      const res = await fetch(`/api/cards/${cardId}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Error al eliminar carta");
      onReload();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error desconocido");
    }
  }, [onReload]);

  return (
    <div className="card-management">
      <div className="card-management-header">
        <h2 className="card-management-title">Administrar Cartas</h2>
        <div className="card-management-actions">
          <button className="card-management-btn" onClick={() => setCreating(true)}>
            + Nueva Carta
          </button>
          <button className="card-management-btn card-management-btn--back" onClick={onBack}>
            Volver
          </button>
        </div>
      </div>

      {error && <p className="card-management-error">{error}</p>}

      {creating && (
        <CardEditor
          card={null}
          onSave={(q, a) => { void handleSave(q, a); }}
          onCancel={() => setCreating(false)}
        />
      )}

      <ul className="card-management-list">
        {cards.map((card) => (
          <li key={card.id} className="card-management-item">
            <div className="card-management-card">
              <strong className="card-management-question">{card.question}</strong>
              <span className="card-management-sep">—</span>
              <span className="card-management-answer">{card.answer}</span>
            </div>
            <div className="card-management-item-actions">
              <button className="card-management-item-btn" onClick={() => setEditing(card)}>
                Editar
              </button>
              <button
                className="card-management-item-btn card-management-item-btn--danger"
                onClick={() => { void handleDelete(card.id); }}
              >
                Eliminar
              </button>
            </div>
            {editing?.id === card.id && (
              <CardEditor
                card={editing}
                onSave={(q, a) => { void handleSave(q, a, card.id); }}
                onCancel={() => setEditing(null)}
              />
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
