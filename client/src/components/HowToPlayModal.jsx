import { useEffect, useRef } from 'react';
import './Account.css';

function HowToPlayModal({ onClose }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();

    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className="account-summary-dialog account-help-dialog"
      dir="rtl"
      aria-labelledby="help-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <h2 id="help-title">איך משחקים?</h2>

      <ul className="account-help-steps">
        <li>
          <span>💬</span>
          קראו את ההודעה שמופיעה בצ׳אט.
        </li>

        <li>
          <span>🛡️</span>
          בחרו תגובה בטוחה אחת מתוך 3 אפשרויות.
        </li>

        <li>
          <span>⭐</span>
          כל תשובה נכונה מזכה ב־10 נקודות.
        </li>

        <li>
          <span>📈</span>
          למדו מהמשוב והתקדמו ברמות.
        </li>
      </ul>

      <button type="button" onClick={onClose}>
        הבנתי!
      </button>
    </dialog>
  );
}

export default HowToPlayModal;