import type { SessionSummary } from "../hooks/useSession";
import "./Summary.css";

interface SummaryProps {
  summary: SessionSummary;
  onStudyAgain: () => void;
  onBack: () => void;
}

export function Summary({ summary, onStudyAgain, onBack }: SummaryProps) {
  return (
    <div className="summary">
      <h2 className="summary__title">Resumen final</h2>

      <div className="summary__stats">
        <div className="summary__stat">
          <span className="summary__stat-value">{summary.total}</span>
          <span className="summary__stat-label">Total</span>
        </div>
        <div className="summary__stat summary__stat--correct">
          <span className="summary__stat-value">{summary.correct}</span>
          <span className="summary__stat-label">Correctas</span>
        </div>
        <div className="summary__stat summary__stat--incorrect">
          <span className="summary__stat-value">{summary.incorrect}</span>
          <span className="summary__stat-label">Incorrectas</span>
        </div>
      </div>

      <p className="summary__rounds">Rondas jugadas: {summary.rounds}</p>

      <div className="summary__details">
        <h3 className="summary__details-title">Detalle por carta</h3>
        {summary.details.map((detail) => (
          <div key={detail.cardId} className="summary__detail-item">
            <p className="summary__detail-question">{detail.question}</p>
            <p className="summary__detail-result">
              Ronda 1: {detail.round1 === null ? "—" : detail.round1 ? "✅" : "❌"}
              {detail.round2 !== null && (
                <> | Ronda 2: {detail.round2 ? "✅" : "❌"}</>
              )}
            </p>
          </div>
        ))}
      </div>

      <div className="summary__actions">
        <button className="summary__btn summary__btn--primary" onClick={onStudyAgain}>
          Estudiar de nuevo
        </button>
        <button className="summary__btn summary__btn--secondary" onClick={onBack}>
          Volver a las cartas
        </button>
      </div>
    </div>
  );
}
