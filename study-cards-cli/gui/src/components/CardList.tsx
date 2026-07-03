import { useState } from "react";
import type { CardData } from "../hooks/useCards";
import { CardFlip } from "./CardFlip";
import "./CardList.css";

interface CardListProps {
  cards: CardData[];
}

export function CardList({ cards }: CardListProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const currentCard = cards[currentIndex];
  if (!currentCard) return <p className="card-list__empty">No hay cartas</p>;

  function handlePrev() {
    setCurrentIndex((i) => Math.max(0, i - 1));
    setFlipped(false);
  }

  function handleNext() {
    setCurrentIndex((i) => Math.min(cards.length - 1, i + 1));
    setFlipped(false);
  }

  function handleFlip() {
    setFlipped((f) => !f);
  }

  return (
    <div
      className="card-list"
      tabIndex={0}
      role="region"
      aria-label="Lista de cartas"
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") handlePrev();
        else if (e.key === "ArrowRight") handleNext();
        else if (e.key === " " || e.key === "Enter") { e.preventDefault(); handleFlip(); }
      }}
    >
      <div className="card-list__counter" aria-live="polite" aria-atomic="true">
        {currentIndex + 1} / {cards.length}
      </div>
      <CardFlip card={currentCard} flipped={flipped} onFlip={handleFlip} />
      <div className="card-list__nav">
        <button
          className="card-list__btn"
          onClick={handlePrev}
          disabled={currentIndex === 0}
          aria-label="Carta anterior"
        >
          ← Anterior
        </button>
        <button
          className="card-list__btn"
          onClick={handleNext}
          disabled={currentIndex === cards.length - 1}
          aria-label="Siguiente carta"
        >
          Siguiente →
        </button>
      </div>
    </div>
  );
}
