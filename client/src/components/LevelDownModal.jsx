import React from 'react';

// חלון קופץ (מספר 10 בתרשים) המוצג מיד כאשר המשתמש צובר 5 טעויות ויורד רמה
const LevelDownModal = ({ newLevel, onContinue }) => {
  return (
    <div className="modal-overlay">
      <div className="modal-content level-down-modal">
        {/* כפתור סגירה (X) */}
        <button className="modal-close-btn" onClick={onContinue} aria-label="סגור">
          ✕
        </button>

        {/* הודעת ירידת רמה לפי האפיון */}
        <h2 className="modal-title level-down-title">אופס! ירדת רמה</h2>
        <p className="modal-subtitle">
          צברת 5 טעויות בסבב זה. מתחילים סבב חדש ברמה <strong>{newLevel}</strong>.
        </p>

        {/* כפתור להתחלת הסבב החדש ברמה הנמוכה יותר */}
        <button className="btn-modal-primary" onClick={onContinue}>
          המשך למשחק
        </button>
      </div>
    </div>
  );
};

export default LevelDownModal;
