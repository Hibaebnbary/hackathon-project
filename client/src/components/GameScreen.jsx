import React, { useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import GameHeader from './GameHeader';
import OptionsList from './OptionsList';
import FeedbackBox from './FeedbackBox';
import RoundSummaryModal from './RoundSummaryModal';
import LevelDownModal from './LevelDownModal';
import './Game.css';
import CyberCat from './CyberCat';


// נתוני דמה (Mock Data) התואמים בדיוק למבנה ה-JSON בחוזה ה-API לצורך פיתוח ובדיקות
const MOCK_SCENARIOS = [
  {
    scenarioId: 's101',
    assignmentId: 'a501',
    content: {
      sender: 'דני',
      message: 'שלום! אני דני נעים להכיר. רציתי לשאול איזה כיתה אתה?'
    },
    options: [
      { id: '1', text: 'כיתה ז' },
      { id: '2', text: 'לא כל כך מכיר אותך' },
      { id: '3', text: 'חסימה' }
    ],
    level: 2,
    roundNumber: 2,
    scenarioNumber: 9
  },
  {
    scenarioId: 's102',
    assignmentId: 'a502',
    content: {
      sender: 'דני',
      message: 'היי! תלחץ על הקישור הזה ותראה תמונה מצחיקה שלך: http://bit.ly'
    },
    options: [
      { id: '1', text: 'ללחוץ מיד על הקישור מתוך סקרנות' },
      { id: '2', text: 'לא ללחוץ על קישורים חשודים ולמחוק את ההודעה' },
      { id: '3', text: 'להעביר את הקישור לחברים אחרים' }
    ],
    level: 2,
    roundNumber: 2,
    scenarioNumber: 10
  }
];

// מסך המשחק הראשי במבנה של שיחת צ'אט מתמשכת (תואם חוזה API + אנימציית זיקוקים)
const GameScreen = ({ user, onEndGame, profileControl }) => {
  const username = user?.username || 'CyberHero';
  const [gameState, setGameState] = useState({
    level: 2,
    totalScore: user?.totalScore || 110,
    roundNumber: user?.roundNumber || 2
  });

  const [scenarioIndex, setScenarioIndex] = useState(0);
  const currentScenario = MOCK_SCENARIOS[scenarioIndex];

  // היסטוריית הודעות הצ'אט לשמירה על רצף שיחה מתמשך במסך
  const [chatHistory, setChatHistory] = useState([
    {
      id: `scenario-${MOCK_SCENARIOS[0].scenarioId}`,
      type: 'incoming',
      sender: MOCK_SCENARIOS[0].content.sender,
      text: MOCK_SCENARIOS[0].content.message
    }
  ]);

  const [selectedOptionId, setSelectedOptionId] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [attemptResult, setAttemptResult] = useState(null);
  const [activeModal, setActiveModal] = useState(null);

  // הפניה לתחתית הצ'אט לצורך גלילה אוטומטית בהודעה חדשה
  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory, attemptResult]);

  // הפעלת אפקט זיקוקים בעת תשובה נכונה
  const triggerFireworks = () => {
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 }
    });
  };

  // שליחת תשובה (מדמה קריאת POST /api/attempts)
  const handleSelectOption = (optionId) => {
    if (attemptResult || isLoading) return;

    const chosenOption = currentScenario.options.find((opt) => opt.id === optionId);
    setSelectedOptionId(optionId);
    setIsLoading(true);

    setTimeout(() => {
      // בדיקת נכונות לצורך הדמיה (במציאות הבאק-אנד מחזיר isCorrect)
      const isCorrect =
        (currentScenario.scenarioId === 's101' && optionId === '2') ||
        (currentScenario.scenarioId === 's102' && optionId === '2');

      const isLastInRound = currentScenario.scenarioNumber === 10;

      // הוספת תשובת השחקן כבועת הודעה יוצאת בצ'אט
      setChatHistory((prev) => [
        ...prev,
        {
          id: `answer-${currentScenario.scenarioId}`,
          type: 'outgoing',
          sender: username,
          text: chosenOption?.text || '',
          isCorrect
        }
      ]);

      // הפעלת זיקוקים אם התשובה נכונה
      if (isCorrect) {
        triggerFireworks();
      }

      const testLevelDown =
  !isCorrect &&
  currentScenario.scenarioNumber === 9 &&
  gameState.level > 1;

const testLevelUp =
  isLastInRound &&
  isCorrect &&
  gameState.level < 3;

const mockResponse = {
  isCorrect,
  feedback: isCorrect
    ? 'תשובה נכונה! כל הכבוד, שמרת על הפרטיות והבטיחות שלך ברשת.'
    : 'תשובה שגויה! זהירות משיתוף פרטים אישיים או קישורים חשודים עם זרים.',

  correctOptionIds: isCorrect ? [] : ['2'],
  pointsEarned: isCorrect ? 10 : 0,
  totalScore: gameState.totalScore + (isCorrect ? 10 : 0),

  level: testLevelDown
    ? gameState.level - 1
    : testLevelUp
      ? gameState.level + 1
      : gameState.level,

  levelChange: testLevelDown
    ? 'down'
    : testLevelUp
      ? 'up'
      : 'none',

  roundEnded: testLevelDown || isLastInRound,

  roundNumber: testLevelDown || isLastInRound
    ? gameState.roundNumber + 1
    : gameState.roundNumber,

  roundSummary: isLastInRound && !testLevelDown
    ? {
        roundNumber: gameState.roundNumber,
        completed: 10,
        correct: isCorrect ? 8 : 7,
        wrong: isCorrect ? 2 : 3,
        successRate: isCorrect ? 80 : 70,
        pointsEarned: isCorrect ? 80 : 70
      }
    : null
};

      setAttemptResult(mockResponse);
      setGameState((prev) => ({
        ...prev,
        totalScore: mockResponse.totalScore,
        level: mockResponse.level,
        roundNumber: mockResponse.roundNumber
      }));
      setIsLoading(false);
    }, 300);
  };

  // לחיצה על "המשך" בתיבת המשוב
  const handleNextStep = () => {
    if (!attemptResult) return;

    if (attemptResult.levelChange === 'down') {
      setActiveModal('levelDown');
    } else if (attemptResult.roundEnded) {
      setActiveModal('roundSummary');
    } else {
      loadNextScenario();
    }
  };

  // מעבר לסיטואציה הבאה תוך שמירה על היסטוריית הצ'אט הקודמת
  const loadNextScenario = () => {
    const nextIndex = (scenarioIndex + 1) % MOCK_SCENARIOS.length;
    const nextScenario = MOCK_SCENARIOS[nextIndex];

    setActiveModal(null);
    setAttemptResult(null);
    setSelectedOptionId(null);
    setScenarioIndex(nextIndex);

    // הוספת הסיטואציה החדשה להמשך השיחה בצ'אט
    setChatHistory((prev) => [
      ...prev,
      {
        id: `scenario-${nextScenario.scenarioId}-${Date.now()}`,
        type: 'incoming',
        sender: nextScenario.content.sender,
        text: nextScenario.content.message
      }
    ]);
  };

  return (
    <div className="game-screen" dir="rtl">
      <GameHeader
  level={gameState.level}
  totalScore={gameState.totalScore}
  scenarioNumber={currentScenario.scenarioNumber}
  username={username}
  onEndGame={onEndGame}
  profileControl={profileControl}
/>

      <main className="game-layout">
        {/* עמודת החתול המלווה בצד ימין של המסך */}
        <aside className="game-mascot-side">
          <CyberCat
            mood={
              activeModal === 'levelDown'
                ? 'levelDown'
                : attemptResult
                ? attemptResult.isCorrect
                  ? 'happy'
                  : 'wrong'
                : 'idle'
            }
          />
        </aside>

        {/* העמודה המרכזית: חלון הצ'אט, אפשרויות התגובה ותיבת המשוב */}
        <div className="game-main">
          <div className="chat-window">
            {chatHistory.map((msg) => (
              <div
                key={msg.id}
                className={`chat-row ${msg.type === 'outgoing' ? 'outgoing' : 'incoming'}`}
              >
                <div
                  className={`chat-msg-bubble ${
                    msg.type === 'outgoing'
                      ? msg.isCorrect
                        ? 'bubble-user-correct'
                        : 'bubble-user-wrong'
                      : 'bubble-sender'
                  }`}
                >
                  <div className="sender-name">
  {msg.type === 'outgoing' ? username : msg.sender}
</div>
                  <p className="message-text">{msg.text}</p>
                </div>
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>

          <OptionsList
            options={currentScenario.options}
            selectedOptionId={selectedOptionId}
            correctOptionIds={attemptResult?.correctOptionIds || []}
            isAnswered={Boolean(attemptResult)}
            isLoading={isLoading}
            onSelectOption={handleSelectOption}
          />

          {attemptResult && (
            <FeedbackBox
              isCorrect={attemptResult.isCorrect}
              feedback={attemptResult.feedback}
              pointsEarned={attemptResult.pointsEarned}
              onNext={handleNextStep}
            />
          )}
        </div>
      </main>


      {activeModal === 'roundSummary' && (
        <RoundSummaryModal
          roundSummary={attemptResult?.roundSummary}
          currentLevel={gameState.level}
          levelChange={attemptResult?.levelChange}
          onContinue={loadNextScenario}
        />
      )}

      {activeModal === 'levelDown' && (
        <LevelDownModal
          newLevel={gameState.level}
          onContinue={loadNextScenario}
        />
      )}
    </div>
  );
};

export default GameScreen;
