import { useState } from 'react';
import GameScreen from './components/GameScreen.jsx';
import LoginScreen from './components/LoginScreen.jsx';
import RegisterScreen from './components/RegisterScreen.jsx';
import WelcomeScreen from './components/WelcomeScreen.jsx';
import FinalSummaryModal from './components/FinalSummaryModal.jsx';

import {
  loginUser,
  registerUser,
  getProgress,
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
  onBack={handleLogout}
/>
      )}

      {currentScreen === 'game' && user && (
        <div className="game-test-page" dir="rtl">
          <GameScreen
            user={user}
            summaryLoading={summaryLoading}
            resumeVersion={resumeVersion}
            onEndGame={handleEndGame}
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
              onLogout={handleLogout}
              progress={progress}
              onClose={() => {
                setActivePopup(null);
                setResumeVersion((prev) => prev + 1);
              }}
            />
          )}
        </div>
      )}
    </div>
  );
}

export default App;