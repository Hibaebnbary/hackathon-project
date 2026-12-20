import { useState } from 'react';
import GameScreen from './components/GameScreen.jsx';
import LoginScreen from './components/LoginScreen.jsx';
import RegisterScreen from './components/RegisterScreen.jsx';
import WelcomeScreen from './components/WelcomeScreen.jsx';
import FinalSummaryModal from './components/FinalSummaryModal.jsx';
import ProfileMenu from './components/ProfileMenu.jsx';
import EditUsernameModal from './components/EditUsernameModal.jsx';

import {
  loginUser,
  registerUser,
  getProgress,
  updateUsername,
} from './api.js';

function App() {
  const [currentScreen, setCurrentScreen] = useState('login');
  const [user, setUser] = useState(null);
  const [activePopup, setActivePopup] = useState(null);
  const [progress, setProgress] = useState(null);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [summaryError, setSummaryError] = useState('');
  const [resumeVersion, setResumeVersion] = useState(0);

  async function handleLogin(username) {
    const existingUser = await loginUser(username);

    setUser(existingUser);
    setCurrentScreen('welcome');
  }

  async function handleRegister(username, ageGroup) {
    const newUser = await registerUser(username, ageGroup);

    setUser(newUser);
    setCurrentScreen('welcome');
  }

  async function handleEditUsername(newUsername) {
    const updatedUser = await updateUsername(
      user.userId,
      newUsername
    );

    setUser(updatedUser);
    setActivePopup(null);
  }

  async function handleEndGame() {
    if (summaryLoading) return;

    setSummaryLoading(true);
    setSummaryError('');
    setActivePopup(null);

    try {
      const result = await getProgress(user.userId);

      setProgress(result);
      setActivePopup('summary');
    } catch {
      setSummaryError('לא ניתן לטעון את הסיכום, נסו שוב');
    } finally {
      setSummaryLoading(false);
    }
  }

  function handleLogout() {
    setActivePopup(null);
    setProgress(null);
    setSummaryError('');
    setUser(null);
    setCurrentScreen('login');
  }

  return (
    <div className="screen-container">
      {currentScreen === 'login' && (
        <LoginScreen
          onLogin={handleLogin}
          onRegister={() => setCurrentScreen('register')}
        />
      )}

      {currentScreen === 'register' && (
        <RegisterScreen
          onRegister={handleRegister}
          onBack={() => setCurrentScreen('login')}
        />
      )}

      {currentScreen === 'welcome' && (
        <WelcomeScreen
          user={user}
          onStartGame={() => setCurrentScreen('game')}
        />
      )}

      {currentScreen === 'game' && user && (
        <div className="game-test-page" dir="rtl">
          <GameScreen
            user={user}
            summaryLoading={summaryLoading}
resumeVersion={resumeVersion}
            onEndGame={handleEndGame}
            profileControl={
              <div className="account-profile-container game-profile-control">
                <button
                  type="button"
                  className="user-badge"
                  aria-label="פתיחת תפריט משתמש"
                  aria-expanded={activePopup === 'profile'}
                  disabled={summaryLoading}
                  onClick={() =>
                    setActivePopup(
                      activePopup === 'profile' ? null : 'profile'
                    )
                  }
                >
                  {user.username.slice(0, 2).toUpperCase()}
                </button>

                {activePopup === 'profile' && (
                  <ProfileMenu
                    username={user.username}
                    onEditUsername={() => setActivePopup('edit')}
                    onLogout={handleLogout}
                    onClose={() => setActivePopup(null)}
                  />
                )}
              </div>
            }
          />

          {summaryLoading && (
            <p role="status">טוען את סיכום המשחק...</p>
          )}

          {summaryError && (
            <p className="error" role="alert">
              {summaryError}
            </p>
          )}

          {activePopup === 'summary' && progress && (
            <FinalSummaryModal
              progress={progress}
              onClose={() => {
  setActivePopup(null);
  setResumeVersion((prev) => prev + 1);
}}
            />
          )}

          {activePopup === 'edit' && (
            <EditUsernameModal
              username={user.username}
              onSave={handleEditUsername}
              onClose={() => setActivePopup(null)}
            />
          )}
        </div>
      )}
    </div>
  );
}

export default App;