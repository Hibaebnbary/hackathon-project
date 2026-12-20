import React from 'react';

// רכיב המציג את המשוב לאחר שליחת תשובה, הנקודות שהתקבלו וכפתור המשך
const FeedbackBox = ({ isCorrect, feedback, pointsEarned, onNext }) => {
  return (
    <div className={`feedback-box ${isCorrect ? 'feedback-correct' : 'feedback-wrong'}`}>
      {/* כותרת המשוב והניקוד שנוסף */}
      <div className="feedback-header">
        <strong>{isCorrect ? 'תשובה נכונה!' : 'תשובה שגויה'}</strong>
        {pointsEarned > 0 && <span className="points-badge">+{pointsEarned} נקודות</span>}
      </div>

      {/* הסבר מפורט מהשרת בהתאם לבחירת המשתמש */}
      <p className="feedback-text">{feedback}</p>

      {/* כפתור מעבר לסיטואציה הבאה או לפתיחת חלון סיכום סבב */}
      <button className="btn-next" onClick={onNext}>
        המשך
      </button>
    </div>
  );
};

export default FeedbackBox;
