import React, {
  useState,
  useEffect,
  useRef,
  useCallback,
} from 'react';

import confetti from 'canvas-confetti';
import GameHeader from './GameHeader';
import OptionsList from './OptionsList';
import FeedbackBox from './FeedbackBox';
import RoundSummaryModal from './RoundSummaryModal';
import LevelDownModal from './LevelDownModal';
import CyberCat from './CyberCat';

import {
  getNextScenario,
  submitAnswer,
  getProgress,
} from '../api.js';

import './Game.css';

const CAT_MESSAGES = [
  'בואו נבדוק את ההודעה יחד! 🔍',
  'מה לדעתכם הכי בטוח לעשות?',
  'שימו לב לפרטים הקטנים!',
  'קחו את הזמן, אין צורך למהר.',
  'בואו נחשוב לפני שנענה!',
  'אני כאן איתכם!',
  'חושבים פעמיים לפני שלוחצים!',
  'קדימה, לאתגר הבא!',
];
function getErrorMessage(error) {
  switch (error.code) {
    case 'SCENARIO_UNAVAILABLE':
      return 'לא ניתן לקבל סיטואציה כרגע, נסו שוב';

    case 'NETWORK_ERROR':
      return 'בעיית חיבור, נסו שוב';

    case 'ALREADY_ANSWERED':
      return 'כבר ענית על הסיטואציה הזאת';

    case 'USER_NOT_FOUND':
      return 'המשתמש לא נמצא';

    case 'INVALID_OPTION':
      return 'אפשרות התגובה אינה תקינה';

    case 'ASSIGNMENT_NOT_FOUND':
    case 'FORBIDDEN':
      return 'לא ניתן למצוא את הסיטואציה המתאימה';

    default:
      return 'אירעה שגיאה, נסו שוב';
  }
}

const GameScreen = ({
  user,
  onEndGame,
  summaryLoading = false,
  resumeVersion = 0,
}) => {
  const username = user.username;
  const userId = user.userId;

  const [gameState, setGameState] = useState({
    level: user.level,
    totalScore: user.totalScore,
    roundNumber: user.roundNumber,
    completedInRound: user.completedInRound,
  });

  const [currentScenario, setCurrentScenario] = useState(null);
  const [chatHistory, setChatHistory] = useState([]);
  const [selectedOptionId, setSelectedOptionId] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [attemptResult, setAttemptResult] = useState(null);
  const [activeModal, setActiveModal] = useState(null);
  const [error, setError] = useState('');
  const [needsProgressSync, setNeedsProgressSync] = useState(false);

  const chatEndRef = useRef(null);
  const busyRef = useRef(false);
  const requestIdRef = useRef(0);
  const lastResumeVersion = useRef(resumeVersion);

  const loadNextScenario = useCallback(
    async (refreshProgress = false) => {
      if (busyRef.current) return;

      busyRef.current = true;
      const requestId = ++requestIdRef.current;

      setIsLoading(true);
      setError('');
      setActiveModal(null);
      setAttemptResult(null);
      setSelectedOptionId(null);
      setCurrentScenario(null);

      try {
        if (refreshProgress) {
          const progress = await getProgress(userId);

          if (requestId !== requestIdRef.current) return;

          setGameState({
            level: progress.level,
            totalScore: progress.totalScore,
            roundNumber: progress.roundNumber,
            completedInRound: progress.completedInRound,
          });
        }

        const scenario = await getNextScenario(userId);

        if (requestId !== requestIdRef.current) return;

        setCurrentScenario(scenario);
        setNeedsProgressSync(false);

        setGameState((prev) => ({
          ...prev,
          level: scenario.level,
          roundNumber: scenario.roundNumber,
        }));

        setChatHistory((prev) => {
          const messageId = `scenario-${scenario.assignmentId}`;

          if (prev.some((msg) => msg.id === messageId)) {
            return prev;
          }

          return [
            ...prev,
            {
              id: messageId,
              type: 'incoming',
              sender: scenario.content.sender,
              text: scenario.content.message,
            },
          ];
        });
      } catch (err) {
        if (requestId !== requestIdRef.current) return;

        setError(getErrorMessage(err));
      } finally {
        if (requestId === requestIdRef.current) {
          busyRef.current = false;
          setIsLoading(false);
        }
      }
    },
    [userId]
  );

  useEffect(() => {
    loadNextScenario();

    return () => {
      requestIdRef.current++;
      busyRef.current = false;
    };
  }, [loadNextScenario]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({
      behavior: 'smooth',
    });
  }, [chatHistory, attemptResult]);

  useEffect(() => {
    if (lastResumeVersion.current === resumeVersion) return;

    lastResumeVersion.current = resumeVersion;

    if (!attemptResult) {
      loadNextScenario(needsProgressSync);
    }
  }, [
    resumeVersion,
    attemptResult,
    loadNextScenario,
    needsProgressSync,
  ]);

  const triggerFireworks = () => {
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 },
    });
  };

  const handleSelectOption = async (optionId) => {
    if (
      busyRef.current ||
      summaryLoading ||
      attemptResult ||
      !currentScenario
    ) {
      return;
    }

    const chosenOption = currentScenario.options.find(
      (opt) => opt.id === optionId
    );

    if (!chosenOption) return;

    busyRef.current = true;

    const requestId = ++requestIdRef.current;

    setSelectedOptionId(optionId);
    setIsLoading(true);
    setError('');

    try {
      const result = await submitAnswer(
        userId,
        currentScenario.assignmentId,
        optionId
      );

      if (requestId !== requestIdRef.current) return;

      setAttemptResult(result);

      setGameState({
        totalScore: result.totalScore,
        level: result.level,
        roundNumber: result.roundNumber,
        completedInRound: result.completedInRound,
      });

      setChatHistory((prev) => [
        ...prev,
        {
          id: `answer-${currentScenario.assignmentId}`,
          type: 'outgoing',
          sender: username,
          text: chosenOption.text,
          isCorrect: result.isCorrect,
        },
      ]);

      if (result.isCorrect) {
        triggerFireworks();
      }
    } catch (err) {
      if (requestId !== requestIdRef.current) return;

      setError(getErrorMessage(err));
      setSelectedOptionId(null);

      if (
        err.code === 'ALREADY_ANSWERED' ||
        err.code === 'ASSIGNMENT_NOT_FOUND'
      ) {
        setCurrentScenario(null);
        setNeedsProgressSync(true);
      }
    } finally {
      if (requestId === requestIdRef.current) {
        busyRef.current = false;
        setIsLoading(false);
      }
    }
  };

  const handleNextStep = () => {
    if (!attemptResult || busyRef.current) return;

    if (attemptResult.levelChange === 'down') {
      setActiveModal('levelDown');
    } else if (
      attemptResult.roundEnded &&
      attemptResult.roundSummary
    ) {
      setActiveModal('roundSummary');
    } else {
      loadNextScenario();
    }
  };

  function handleEndGame() {
    if (busyRef.current || summaryLoading) return;

    onEndGame();
  }

  return (
    <div className="game-screen" dir="rtl">
      <GameHeader
        level={gameState.level}
        totalScore={gameState.totalScore}
        scenarioNumber={
          currentScenario?.scenarioNumber ??
          Math.min(gameState.completedInRound + 1, 10)
        }
        username={username}
        onEndGame={handleEndGame}
      />

      <main className="game-layout">
        <aside
  className="game-mascot-side"
  style={{
    visibility: attemptResult ? 'hidden' : 'visible',
  }}
>
          <CyberCat
          showMessage={!attemptResult}
            mood={
  isLoading && !currentScenario
    ? 'loading'
    : activeModal === 'levelDown'
      ? 'levelDown'
      : attemptResult
        ? attemptResult.isCorrect
          ? 'happy'
          : 'wrong'
        : 'idle'
}
           customMessage={
  isLoading && !currentScenario
    ? 'רק רגע, אני מכין את האתגר הבא...'
    : !attemptResult && currentScenario
      ? CAT_MESSAGES[
          (currentScenario.scenarioNumber - 1 +
            currentScenario.roundNumber - 1) %
            CAT_MESSAGES.length
        ]
      : ''
}
          />
        </aside>

        <div
          className="game-main"
          aria-busy={isLoading || summaryLoading}
        >
          <div className="chat-window">
            {chatHistory.map((msg) => (
              <div
                key={msg.id}
                className={`chat-row ${
                  msg.type === 'outgoing'
                    ? 'outgoing'
                    : 'incoming'
                }`}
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
                    {msg.type === 'outgoing'
                      ? username
                      : msg.sender}
                  </div>

                  <p className="message-text">
                    {msg.text}
                  </p>
                </div>
              </div>
            ))}

            {isLoading && !currentScenario && (
              <p role="status">טוען סיטואציה...</p>
            )}

            <div ref={chatEndRef} />
          </div>

          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}

          {!currentScenario && !isLoading && error && (
            <button
              type="button"
              onClick={() =>
                loadNextScenario(needsProgressSync)
              }
            >
              נסו שוב
            </button>
          )}

          {currentScenario && (
            <OptionsList
              options={currentScenario.options}
              selectedOptionId={selectedOptionId}
              correctOptionIds={
                attemptResult?.correctOptionIds || []
              }
              isAnswered={Boolean(attemptResult)}
              isLoading={isLoading || summaryLoading}
              onSelectOption={handleSelectOption}
            />
          )}

          {attemptResult && !activeModal && (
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
          onContinue={() => loadNextScenario()}
        />
      )}

      {activeModal === 'levelDown' && (
        <LevelDownModal
          newLevel={gameState.level}
          onContinue={() => loadNextScenario()}
        />
      )}
    </div>
  );
};

export default GameScreen;