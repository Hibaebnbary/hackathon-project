import { useState } from 'react';
import './Account.css';
import CyberCat from './CyberCat.jsx';
import { validateUsername } from './usernameValidation.js';
function RegisterScreen({ onRegister, onBack }) {
  const [username, setUsername] = useState('');
  const [ageGroup, setAgeGroup] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleRegister(event) {
    event.preventDefault();

    if (loading) return;

    setError('');

const usernameError = validateUsername(username);

if (usernameError) {
  setError(usernameError);
  return;
}

    if (!ageGroup) {
      setError('יש לבחור קבוצת גיל');
      return;
    }

    setLoading(true);

    try {
      await onRegister(username.trim(), ageGroup);
    } catch (err) {
      if (err.code === 'USERNAME_TAKEN') {
        setError('שם המשתמש כבר תפוס, בחרו שם אחר');
      } else {
        setError('אירעה שגיאה, נסו שוב');
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="account-screen account-themed" dir="rtl">
      <div className="account-card account-themed-card">

        <div className="account-hero">
          <div className="account-hero-mascot">

            <CyberCat mood="idle" showMessage={false} />

            <span
              className="account-orbit-star"
              aria-hidden="true"
            >
              ✦
            </span>

            <span
              className="account-orbit-star second"
              aria-hidden="true"
            >
              ✧
            </span>

            <span
              className="account-orbit-peach"
              aria-hidden="true"
            />

            <span
              className="account-orbit-mint"
              aria-hidden="true"
            />

          </div>

<p className="account-game-name" dir="ltr">
  <span className="logo-cat">Cat</span>
  <span className="logo-fish">fish</span>
</p>
        </div>

        <div className="account-themed-body">

          <h1>יצירת חשבון חדש</h1>

          <form onSubmit={handleRegister}>

            <label htmlFor="register-username">
              שם משתמש
            </label>

            <input
              id="register-username"
              type="text"
              placeholder="למשל: CyberHero_12"
              value={username}
              onChange={(event) => {
                setUsername(event.target.value);
                setError('');
              }}
              disabled={loading}
            />

            <fieldset className="account-age-group" disabled={loading}>
  <legend>קבוצת גיל</legend>

  <div className="account-age-options">
    {['7-9', '10-12'].map((group) => (
      <label className="account-age-option" key={group}>
        <input
          type="radio"
          name="ageGroup"
          value={group}
          checked={ageGroup === group}
          onChange={() => {
            setAgeGroup(group);
            setError('');
          }}
        />

        <span dir="ltr">{group}</span>
      </label>
    ))}
  </div>
</fieldset>

            {error && (
              <p className="error" role="alert">
                {error}
              </p>
            )}

            <button type="submit" disabled={loading}>
              {loading ? 'טוען...' : 'הרשמה'}
            </button>

            <button
              type="button"
              className="secondary"
              onClick={onBack}
              disabled={loading}
            >
              חזרה למסך הכניסה
            </button>

          </form>
        </div>

      </div>
    </div>
  );
}

export default RegisterScreen;