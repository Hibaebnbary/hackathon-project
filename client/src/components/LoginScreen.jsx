import { useState } from 'react';
import './Account.css';
import CyberCat from './CyberCat.jsx';
import { validateUsername } from './usernameValidation.js';
function LoginScreen({ onLogin, onRegister }) {
  const [username, setUsername] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleLogin(event) {
    event.preventDefault();

    if (loading) return;

    setError('');

 const usernameError = validateUsername(username);

if (usernameError) {
  setError(usernameError);
  return;
}

    setLoading(true);

    try {
      await onLogin(username.trim());
    } catch (err) {
      if (err.code === 'USER_NOT_FOUND') {
        setError('שם המשתמש לא נמצא');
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

          <h1>ברוכים הבאים</h1>

          <form onSubmit={handleLogin}>

            <label htmlFor="login-username">
              שם משתמש
            </label>

            <input
              id="login-username"
              type="text"
placeholder="למשל: CyberHero_12"
              value={username}
              onChange={(event) => {
                setUsername(event.target.value);
                setError('');
              }}
              disabled={loading}
            />

            {error && (
              <p className="error" role="alert">
                {error}
              </p>
            )}

            <button type="submit" disabled={loading}>
              {loading ? 'טוען...' : 'כניסה'}
            </button>

          </form>

          <div
            className="account-form-divider"
            aria-hidden="true"
          />

          <p className="account-themed-label">
            אין לך חשבון?
          </p>

          <button
            type="button"
            className="secondary"
            onClick={onRegister}
            disabled={loading}
          >
            צור חשבון
          </button>

        </div>
      </div>
    </div>
  );
}

export default LoginScreen;