
import { useState, useEffect, useRef } from 'react';
import './Account.css';

function EditUsernameModal({ username, onSave, onClose }) {
  const [newUsername, setNewUsername] = useState(username);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();

    return () => dialog.close();
  }, []);

  async function handleSave(event) {
    event.preventDefault();

    if (loading) return;

    setError('');

    if (!newUsername.trim()) {
      setError('יש להזין שם משתמש');
      return;
    }

    setLoading(true);

    try {
      await onSave(newUsername.trim());
    } catch (err) {
      if (err.code === 'USERNAME_TAKEN') {
        setError('שם המשתמש כבר תפוס');
      } else {
        setError('אירעה שגיאה, נסו שוב');
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="account-summary-dialog account-edit-dialog"
      dir="rtl"
      aria-labelledby="edit-username-title"
      onCancel={(event) => {
        event.preventDefault();
        if (!loading) onClose();
      }}
    >
      <h2 id="edit-username-title">שינוי שם משתמש</h2>

      <p className="subtitle">
        בחרו שם משתמש חדש
      </p>

      <form onSubmit={handleSave}>
        <label htmlFor="new-username">
          שם משתמש
        </label>

        <input
          id="new-username"
          type="text"
          value={newUsername}
          onChange={(event) => {
            setNewUsername(event.target.value);
            setError('');
          }}
          disabled={loading}
        />

        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}

        <div className="account-edit-actions">
          <button type="submit" disabled={loading}>
            {loading ? 'שומר...' : 'שמירה'}
          </button>

          <button
            type="button"
            className="secondary"
            onClick={onClose}
            disabled={loading}
          >
            ביטול
          </button>
        </div>
      </form>
    </dialog>
  );
}

export default EditUsernameModal;
