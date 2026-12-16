import React from 'react';

// חלון קופץ (מספר 9 בתרשים) המוצג בסיום סבב מלא של 10 סיטואציות
const RoundSummaryModal = ({ roundSummary, currentLevel, levelChange, onContinue }) => {
  // אם אין נתוני סיכום סבב, לא מציגים את החלון
  if (!roundSummary) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content round-summary-modal">
        {/* כפתור סגירה (X) שממשיך לסבב הבא */}
        <button className="modal-close-btn" onClick={onContinue} aria-label="סגור">
          ✕
        </button>

        {/* הודעה מיוחדת במקרה של עליית רמה */}
        {levelChange === 'up' ? (
          <h2 className="modal-title level-up-title">כל הכבוד! עלית רמה! 🎉</h2>
        ) : (
          <h2 className="modal-title">סיום סבב {roundSummary.roundNumber}</h2>
        )}

        {/* נתוני הסבב שהסתיים לפי חוזה ה-API */}
        <div className="summary-details">
          <p>ניקוד שצברת בסבב: <strong>{roundSummary.pointsEarned}</strong></p>
          <p>רמה נוכחית: <strong>{currentLevel}</strong></p>
          <p>
            ענית על <strong>{roundSummary.correct}/{roundSummary.completed}</strong> תשובות נכונות בסבב זה
          </p>
        </div>

        {/* כפתור המשך לסבב החדש */}
        <button className="btn-modal-primary" onClick={onContinue}>
          המשך לסבב הבא
        </button>
      </div>
    </div>
  );
};

export default RoundSummaryModal;
