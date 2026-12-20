function GameHeader({
  level,
  totalScore,
  scenarioNumber,
  onEndGame,
  profileControl,
}) {
  return (
    <header className="game-header">
      <button
        type="button"
        className="btn-end-game"
        onClick={onEndGame}
      >
        סיים משחק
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

      {profileControl}
    </header>
  );
}

export default GameHeader;