import CyberCat from './CyberCat.jsx';

const LevelDownModal = ({ newLevel, onContinue }) => {
  return (
    <div className="modal-overlay">
      <div className="modal-content level-down-modal">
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
            mood="levelDown"
            showMessage={false}
          />
        </div>

        <h2 className="modal-title level-down-title">
          אופס! ירדתם רמה
        </h2>

        <p className="modal-subtitle">
          צברתם 5 טעויות בסבב זה.
          מתחילים סבב חדש ברמה <strong>{newLevel}</strong>.
        </p>

        <p className="modal encouragement-text">
          לא נורא, לומדים מטעויות! 💜
        </p>

        <button
          type="button"
          className="btn-modal-primary"
          onClick={onContinue}
        >
          המשך למשחק
        </button>
      </div>
    </div>
  );
};

export default LevelDownModal;