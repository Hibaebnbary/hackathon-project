import GameScreen from './components/GameScreen.jsx';
import { useState } from 'react';
import LoginScreen from './components/LoginScreen.jsx';
import RegisterScreen from './components/RegisterScreen.jsx';
import WelcomeScreen from './components/WelcomeScreen.jsx';
import FinalSummaryModal from './components/FinalSummaryModal.jsx';
import ProfileMenu from './components/ProfileMenu.jsx';
import EditUsernameModal from './components/EditUsernameModal.jsx';

function App() {
  const [currentScreen, setCurrentScreen] = useState('login');
  const [user, setUser] = useState(null);
  const [activePopup, setActivePopup] = useState(null);

  const [mockUsers, setMockUsers] = useState([
    {
      userId: 'mock-1',
      username: 'Shaden',
      ageGroup: '11-13',
      level: 1,
      totalScore: 0,
      roundNumber: 1,
      completedInRound: 0,
      correctInRound: 0,
      wrongInRound: 0,
    },
  ]);

  async function handleLogin(username) {
    const existingUser = mockUsers.find(
      (u) => u.username.toLowerCase() === username.toLowerCase()
    );

    if (!existingUser) {
      const error = new Error('User not found');
      error.code = 'USER_NOT_FOUND';
      throw error;
    }

    setUser(existingUser);
    setCurrentScreen('welcome');
  }

  async function handleRegister(username, ageGroup) {
    const exists = mockUsers.some(
      (u) => u.username.toLowerCase() === username.toLowerCase()
    );

    if (exists) {
      const error = new Error('Username taken');
      error.code = 'USERNAME_TAKEN';
      throw error;
    }

    const newUser = {
      userId: `mock-${mockUsers.length + 1}`,
      username,
      ageGroup,
      level: 1,
      totalScore: 0,
      roundNumber: 1,
      completedInRound: 0,
      correctInRound: 0,
      wrongInRound: 0,
    };

    setMockUsers((previous) => [...previous, newUser]);
    setUser(newUser);
    setCurrentScreen('welcome');
  }

  async function handleEditUsername(newUsername) {
    const exists = mockUsers.some(
      (u) =>
        u.userId !== user.userId &&
        u.username.toLowerCase() === newUsername.toLowerCase()
    );

    if (exists) {
      const error = new Error('Username taken');
      error.code = 'USERNAME_TAKEN';
      throw error;
    }

    const updatedUser = {
      ...user,
      username: newUsername,
    };

    setMockUsers((previous) =>
      previous.map((u) =>
        u.userId === user.userId ? updatedUser : u
      )
    );

    setUser(updatedUser);
    setActivePopup(null);
  }

  function handleLogout() {
    setActivePopup(null);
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

      {currentScreen === 'game' && (
        <div className="game-test-page" dir="rtl">

          <GameScreen
            user={user}
            onEndGame={() => setActivePopup('summary')}
            profileControl={
              <div className="account-profile-container game-profile-control">

                <button
                  type="button"
                  className="user-badge"
                  aria-label="פתיחת תפריט משתמש"
                  aria-expanded={activePopup === 'profile'}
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

          {activePopup === 'summary' && (
            <FinalSummaryModal
              progress={{
                username: user.username,
                level: 2,
                totalScore: 120,
                totalAnswered: 16,
                totalCorrect: 12,
                totalWrong: 4,
                successRate: 75,
                roundNumber: 2,
                completedInRound: 6,
              }}
              onClose={() => setActivePopup(null)}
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