function GameHeader({
  level,
  totalScore,
  scenarioNumber,
  username,
  onEndGame,
}) {
  return (
    <header className="game-header">
      <button
        type="button"
        className="btn-end-game"
        onClick={onEndGame}
        aria-label="סיכום המשחק"
        title="סיכום המשחק"
      >
        {username?.trim().charAt(0).toUpperCase() || '?'}
      </button>

      <div className="game-stats">
        <span className="stat-item">
          ניקוד: <strong>{totalScore}</strong>
        </span>

        <span className="stat-item">
          רמה: <strong>{level}</strong>
        </span>

        <span className="stat-item">
          שאלה: <strong>{scenarioNumber}/10</strong>
        </span>
      </div>
      <span
        className="game-audio-preview"
        role="img"
        aria-label="הקראה קולית – בקרוב"
        title="הקראה קולית – בקרוב"
      >
        🔊
      </span>
    </header>

  );
}

export default GameHeader;