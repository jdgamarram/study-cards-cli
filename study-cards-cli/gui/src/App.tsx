import { useState } from "react";
import { CardList } from "./components/CardList";
import { CardManagement } from "./components/CardManagement";
import { StudySession } from "./components/StudySession";
import { Summary } from "./components/Summary";
import { useCards } from "./hooks/useCards";
import { useSession } from "./hooks/useSession";
import "./App.css";

type View = "browse" | "study" | "summary" | "manage";

export function App() {
  const { cards, loading, error } = useCards();
  const session = useSession();
  const [view, setView] = useState<View>("browse");

  function handleStartStudy() {
    session.startSession();
    setView("study");
  }

  function handleAnswer(answer: string) {
    session.submitAnswer(answer);
  }

  function handleNextQuestion() {
    session.clearFeedback();
  }

  function handleStudyAgain() {
    session.startSession();
  }

  function handleBackToBrowse() {
    session.reset();
    setView("browse");
  }

  function handleManage() {
    setView("manage");
  }

  if (view === "manage") {
    return (
      <div className="app">
        <header className="app-header">
          <h1 className="app-title">Study Cards</h1>
        </header>
        <main className="app-main">
          <CardManagement
            cards={cards}
            onReload={() => { /* reload handled by useCards */ }}
            onBack={handleBackToBrowse}
          />
        </main>
      </div>
    );
  }

  if (session.summary) {
    return (
      <div className="app">
        <header className="app-header">
          <h1 className="app-title">Study Cards</h1>
        </header>
        <main className="app-main">
          <Summary
            summary={session.summary}
            onStudyAgain={handleStudyAgain}
            onBack={handleBackToBrowse}
          />
        </main>
      </div>
    );
  }

  if (view === "study" && session.currentCard) {
    return (
      <div className="app">
        <header className="app-header">
          <h1 className="app-title">Study Cards</h1>
        </header>
        <main className="app-main">
          <StudySession
            card={session.currentCard}
            feedback={session.feedback}
            progress={session.progress ?? { current: 0, total: 0 }}
            round={session.round}
            loading={session.loading}
            sessionComplete={session.sessionComplete}
            onSubmit={handleAnswer}
            onNextQuestion={handleNextQuestion}
          />
        </main>
      </div>
    );
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1 className="app-title">Study Cards</h1>
        <div className="app-actions">
          <button
            className="app-btn"
            onClick={handleStartStudy}
            disabled={cards.length === 0}
          >
            Comenzar Estudio
          </button>
          <button
            className="app-btn app-btn--secondary"
            onClick={handleManage}
          >
            Administrar
          </button>
        </div>
      </header>
      <main className="app-main">
        {loading && <p className="app-loading">Cargando cartas...</p>}
        {error && <p className="app-error">{error}</p>}
        {!loading && !error && <CardList cards={cards} />}
      </main>
    </div>
  );
}
