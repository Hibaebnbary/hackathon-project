import React from 'react';
import CyberCat from './CyberCat.jsx';

const FeedbackBox = ({ isCorrect, feedback, pointsEarned, onNext }) => {
  return (
    <div className={`feedback-box ${isCorrect ? 'feedback-correct' : 'feedback-wrong'}`}>
      <div className="feedback-header">
        <strong>
          {isCorrect ? 'תשובה נכונה!' : 'תשובה שגויה'}
        </strong>

        {pointsEarned > 0 && (
          <span className="points-badge">
            +{pointsEarned} נקודות
          </span>
        )}
      </div>

      <div className="feedback-text">
        <CyberCat
          mood={isCorrect ? 'happy' : 'wrong'}
          customMessage={feedback}
        />
      </div>

      <button className="btn-next" onClick={onNext}>
        המשך
      </button>
    </div>
  );
};

export default FeedbackBox;