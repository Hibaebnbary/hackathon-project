import React from 'react';

// סרגל עליון של מסך המשחק: מציג ניקוד, רמה, התקדמות בסבב וכפתור סיום
const GameHeader = ({ level, totalScore, scenarioNumber, username, onEndGame }) => {
  return (
    <header className="game-header">
      {/* כפתור מעבר למסך סיכום המשחק */}
      <button className="btn-end-game" onClick={onEndGame}>
        סיים משחק
      </button>

      {/* נתוני ההתקדמות הנוכחיים של השחקן */}
      <div className="game-stats">
        <span className="stat-item">ניקוד: <strong>{totalScore}</strong></span>
        <span className="stat-item">רמה: <strong>{level}</strong></span>
        <span className="stat-item">שאלה: <strong>{scenarioNumber}/10</strong></span>
      </div>

      {/* תגית עם שתי האותיות הראשונות של שם המשתמש */}
      <div className="user-badge" title={username}>
        {username ? username.slice(0, 2).toUpperCase() : 'US'}
      </div>
    </header>
  );
};

export default GameHeader;
