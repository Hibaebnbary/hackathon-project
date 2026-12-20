import { useEffect, useRef } from 'react';
import CyberCat from './CyberCat.jsx';
import './Account.css';

function FinalSummaryModal({ progress, onClose, onLogout })  {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();

    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className="account-summary-dialog account-final-summary"
      dir="rtl"
      aria-labelledby="summary-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <div className="account-summary-mascot">
  <CyberCat mood="happy" showMessage={false} />
</div>

<h1 id="summary-title">סיכום המשחק</h1>

      <p className="subtitle">
        כל הכבוד, {progress.username}!
      </p>

      <div className="account-summary-stats">
        <div className="account-stat">
          <span>ניקוד מצטבר</span>
          <strong>{progress.totalScore}</strong>
        </div>

        <div className="account-stat">
          <span>רמה</span>
          <strong>{progress.level}</strong>
        </div>

        <div className="account-stat">
          <span>תשובות נכונות</span>
          <strong>{progress.totalCorrect}</strong>
        </div>

        <div className="account-stat">
          <span>תשובות שגויות</span>
          <strong>{progress.totalWrong}</strong>
        </div>
      </div>

      <p>
        אחוז הצלחה:{' '}
        {progress.successRate === null
          ? 'אין עדיין נתונים'
          : `${progress.successRate}%`}
      </p>

      <div className="account-progress-bar">
        <div
          className="account-progress-fill"
          style={{
            width: `${progress.successRate ?? 0}%`,
          }}
        />
      </div>

      <div className="account-round-progress">
        <h3>סבב נוכחי: {progress.roundNumber}</h3>

        <p>
          סיטואציות שהושלמו: {progress.completedInRound} מתוך 10
        </p>

        <div className="account-progress-bar">
          <div
            className="account-progress-fill"
            style={{
              width: `${progress.completedInRound * 10}%`,
            }}
          />
        </div>
      </div>
      <div className="account-summary-actions">
        <button type="button" onClick={onClose}>
          חזרה למשחק
        </button>

        <button
          type="button"
          className="secondary"
          onClick={onLogout}
        >
          התנתקות
        </button>
      </div>
    </dialog>
  );
}

export default FinalSummaryModal;