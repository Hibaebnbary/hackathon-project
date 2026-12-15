import { useState } from 'react';
// בהמשך נייבא לכאן את המסכים של שתיכן:
// import GameScreen from './components/game/GameScreen';

function App() {
  // ניהול המסך הפעיל כרגע (כדי שתוכלי לעבוד ישר על המשחק, שמנו כברירת מחדל 'game')
  // בהמשך נשנה את ברירת המחדל ל-'welcome' כשמסכי הפתיחה יהיו מוכנים
  const [currentScreen, setCurrentScreen] = useState('game');

  // נתוני השחקן המשותפים לכל המסכים (נתוני דמה לבדיקה עד לחיבור ה-Login)
  const [user, setUser] = useState({
    userId: 1,
    username: 'היבה',
    ageGroup: '11-13',
    level: 1,
    totalScore: 0,
  });

  return (
    <div className="screen-container">
      {/* כאן נציג את המסך המתאים לפי currentScreen */}
      {currentScreen === 'game' && (
        <div>
          <h2>מסך המשחק של {user.username}</h2>
          <p>רמה: {user.level} | ניקוד: {user.totalScore}</p>
          {/* כאן נכניס את הקומפוננטות שלך: GameHeader, ChatBubble, OptionsList... */}
        </div>
      )}

      {/* בהמשך נוסיף כאן:
      {currentScreen === 'welcome' && <WelcomeScreen ... />}
      {currentScreen === 'login' && <LoginScreen ... />}
      {currentScreen === 'round-summary' && <RoundSummaryModal ... />}
      */}
    </div>
  );
}

export default App;
