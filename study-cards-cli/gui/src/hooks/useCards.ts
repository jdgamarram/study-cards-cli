import { useCallback, useEffect, useState } from "react";

export interface CardData {
  id: string;
  question: string;
  answer: string;
}

interface CardsResponse {
  cards: CardData[];
  filePath: string;
  cardCount: number;
}

export function useCards() {
  const [cards, setCards] = useState<CardData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCards = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/cards");
      if (!res.ok) {
        const data = await res.json() as { error?: string };
        throw new Error(data.error ?? "Error al cargar cartas");
      }
      const data = (await res.json()) as CardsResponse;
      setCards(data.cards);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error desconocido");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCards();
  }, [fetchCards]);

  return { cards, loading, error, reload: fetchCards };
}
