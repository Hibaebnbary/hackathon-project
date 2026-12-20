import CyberCat from './CyberCat.jsx';

const RoundSummaryModal = ({
  roundSummary,
  currentLevel,
  levelChange,
  onContinue,
}) => {
  if (!roundSummary) return null;

  const leveledUp = levelChange === 'up';

  return (
    <div className="modal-overlay">
      <div className="modal-content round-summary-modal">
        <button
          type="button"
          className="modal-close-btn"
          onClick={onContinue}
          aria-label="סגירה"
        >
          ✕
        </button>

        <div className="game-modal-mascot">
          <CyberCat
            mood={leveledUp ? 'happy' : 'idle'}
            showMessage={false}
          />
        </div>

        {leveledUp ? (
          <h2 className="modal-title level-up-title">
            כל הכבוד! עליתם רמה!
          </h2>
        ) : (
          <h2 className="modal-title">
            סיום סבב {roundSummary.roundNumber}
          </h2>
        )}

        <div className="summary-details">
          <p>
            ניקוד שצברתם בסבב:
            <strong> {roundSummary.pointsEarned}</strong>
          </p>

          <p>
            רמה נוכחית:
            <strong> {currentLevel}</strong>
          </p>

          <p>
            עניתם נכון על{' '}
            <strong>
              {roundSummary.correct}/{roundSummary.completed}
            </strong>
            {' '}שאלות בסבב זה

            <span className="round-summary-extra">
              תשובות שגויות: {roundSummary.wrong}
            </span>

            <span className="round-summary-extra">
              אחוז הצלחה: {roundSummary.successRate}%
            </span>
          </p>
        </div>

        <button
          type="button"
          className="btn-modal-primary"
          onClick={onContinue}
        >
          המשך לסבב הבא
        </button>
      </div>
    </div>
  );
};

export default RoundSummaryModal;