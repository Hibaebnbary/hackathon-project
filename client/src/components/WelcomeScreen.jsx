import { useState } from 'react';
import './Account.css';
import CyberCat from './CyberCat.jsx';
import HowToPlayModal from './HowToPlayModal.jsx';

function WelcomeScreen({ user, onStartGame, onBack }) {
  const [showHelp, setShowHelp] = useState(false);

  return (
    <div className="account-screen account-themed" dir="rtl">
      <div className="account-card account-themed-card">

        <div className="account-hero">
          <div className="account-hero-mascot">

            <CyberCat mood="happy" showMessage={false} />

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

          <h1 className="account-welcome-title">
            שלום <bdi>{user.username}</bdi>!
          </h1>

          <p className="account-themed-label">
            מוכנים לשחק?
          </p>

          <div className="account-stats account-welcome-stats">

            <div className="account-stat">
              <span>רמה</span>
              <strong>{user.level}</strong>
            </div>

            <div className="account-stat">
              <span>ניקוד</span>
              <strong>{user.totalScore}</strong>
            </div>

          </div>

          <div className="account-welcome-actions">

            <button
              type="button"
              className="account-start-button"
              onClick={onStartGame}
            >
              התחל משחק
            </button>

            <div className="account-welcome-secondary">

              <button
                type="button"
                className="secondary"
                onClick={() => setShowHelp(true)}
              >
                איך משחקים?
              </button>

              <button
                type="button"
                className="secondary"
                onClick={onBack}
              >
                חזרה לכניסה
              </button>

            </div>
          </div>

          {showHelp && (
            <HowToPlayModal
              onClose={() => setShowHelp(false)}
            />
          )}

        </div>
      </div>
    </div>
  );
}

export default WelcomeScreen;