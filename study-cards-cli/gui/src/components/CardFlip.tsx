import { type KeyboardEvent, useState } from "react";
import type { CardData } from "../hooks/useCards";
import "./CardFlip.css";

interface CardFlipProps {
  card: CardData;
  flipped?: boolean;
  onFlip?: () => void;
}

export function CardFlip({ card, flipped: controlledFlipped, onFlip }: CardFlipProps) {
  const [internalFlipped, setInternalFlipped] = useState(false);
  const isFlipped = controlledFlipped ?? internalFlipped;

  function handleToggle() {
    if (onFlip) {
      onFlip();
    } else {
      setInternalFlipped((f) => !f);
    }
  }

  function handleKeyDown(e: KeyboardEvent) {
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      handleToggle();
    }
  }

  return (
    <div
      className={`card-flip ${isFlipped ? "card-flip--flipped" : ""}`}
      onClick={handleToggle}
      onKeyDown={handleKeyDown}
      role="button"
      tabIndex={0}
      aria-label={isFlipped ? `Respuesta: ${card.answer}` : `Pregunta: ${card.question}`}
    >
      <div className="card-flip__inner">
        <div className="card-flip__front">
          <p className="card-flip__question">{card.question}</p>
        </div>
        <div className="card-flip__back">
          <p className="card-flip__answer">{card.answer}</p>
        </div>
      </div>
    </div>
  );
}
