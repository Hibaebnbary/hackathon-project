const users = [];
const assignments = new Map();

let nextUserId = 1;
let nextAssignmentId = 1;

const scenarios = [
  {
    scenarioId: 's101',
    sender: 'דני',
    message: 'שלח לי את הסיסמה שלך וקבל פרס!',
    options: [
      { id: '1', text: 'לשלוח את הסיסמה' },
      { id: '2', text: 'להתעלם מההודעה' },
      { id: '3', text: 'לדווח על ההודעה' },
    ],
    correctOptionIds: ['2', '3'],
feedbackByOption: {
  '1': 'לא כדאי לשתף סיסמאות. מי שמקבל את הסיסמה שלכם עלול להיכנס לחשבון שלכם.',

  '2': 'מצוין! התעלמות מהודעה חשודה עוזרת להגן על החשבון שלכם.',

  '3': 'כל הכבוד! דיווח על הודעה חשודה יכול לעזור להגן גם על משתמשים אחרים.',
},  },
  {
    scenarioId: 's102',
    sender: 'דני',
    message: 'קיבלת קישור מאדם שאינך מכיר. מה תעשה?',
    options: [
      { id: '1', text: 'ללחוץ על הקישור' },
      { id: '2', text: 'לא לפתוח את הקישור' },
      { id: '3', text: 'לשלוח אותו לחברים' },
    ],
    correctOptionIds: ['2'],
    feedback: 'חשוב להיזהר מקישורים חשודים.',
  },
  {
    scenarioId: 's103',
    sender: 'נועה',
    message: 'אפשר לשלוח לי את כתובת הבית שלך?',
    options: [
      { id: '1', text: 'לשלוח את הכתובת' },
      { id: '2', text: 'לא לשתף מידע אישי' },
      { id: '3', text: 'לשלוח את מספר הטלפון' },
    ],
    correctOptionIds: ['2'],
    feedback: 'חשוב לשמור על הפרטים האישיים שלך.',
  },
  {
    scenarioId: 's104',
    sender: 'מיכל',
    message: 'מישהו שולח לך הודעות מעליבות. מה תעשה?',
    options: [
      { id: '1', text: 'להעליב אותו בחזרה' },
      { id: '2', text: 'לדווח ולשתף מבוגר שסומכים עליו' },
      { id: '3', text: 'לשלוח לו פרטים אישיים' },
    ],
    correctOptionIds: ['2'],
    feedback: 'אפשר לפנות למבוגר שסומכים עליו לקבלת עזרה.',
  },
  {
    scenarioId: 's105',
    sender: 'משחק חדש',
    message: 'האפליקציה מבקשת גישה לכל התמונות שלך.',
    options: [
      { id: '1', text: 'לאשר מיד' },
      { id: '2', text: 'לבדוק למה נדרשת ההרשאה' },
      { id: '3', text: 'לא לאשר הרשאה מיותרת' },
    ],
    correctOptionIds: ['2', '3'],
    feedback: 'כדאי לבדוק הרשאות לפני שמאשרים אותן.',
  },
];

function fail(code) {
  const error = new Error(code);
  error.code = code;
  throw error;
}

function delay() {
  return new Promise((resolve) => setTimeout(resolve, 350));
}

function createUser(username, ageGroup) {
  const user = {
    userId: `mock-${nextUserId++}`,
    username,
    ageGroup,
    level: 1,
    totalScore: 0,
    roundNumber: 1,
    completedInRound: 0,
    correctInRound: 0,
    wrongInRound: 0,
    totalAnswered: 0,
    totalCorrect: 0,
    totalWrong: 0,
  };

  users.push(user);
  return user;
}

function findUser(userId) {
  const user = users.find((u) => u.userId === userId);

  if (!user) fail('USER_NOT_FOUND');

  return user;
}

function userResponse(user) {
  return {
    userId: user.userId,
    username: user.username,
    ageGroup: user.ageGroup,
    level: user.level,
    totalScore: user.totalScore,
    roundNumber: user.roundNumber,
    completedInRound: user.completedInRound,
    correctInRound: user.correctInRound,
    wrongInRound: user.wrongInRound,
  };
}

createUser('Shaden', '10-12');

Object.assign(createUser('DemoUp', '10-12'), {
  level: 2,
  roundNumber: 2,
  completedInRound: 9,
  correctInRound: 7,
  wrongInRound: 2,
  totalAnswered: 19,
  totalCorrect: 15,
  totalWrong: 4,
  totalScore: 150,
});

Object.assign(createUser('DemoDown', '10-12'), {
  level: 2,
  roundNumber: 2,
  completedInRound: 4,
  correctInRound: 0,
  wrongInRound: 4,
  totalAnswered: 14,
  totalCorrect: 8,
  totalWrong: 6,
  totalScore: 80,
});

export async function registerUser(username, ageGroup) {
  await delay();

  username = username.trim();

  if (
    !username ||
    !['7-9', '10-12'].includes(ageGroup)
  ) {
    fail('INVALID_INPUT');
  }

  const exists = users.some(
    (u) => u.username.toLowerCase() === username.toLowerCase()
  );

  if (exists) fail('USERNAME_TAKEN');

  return userResponse(createUser(username, ageGroup));
}

export async function loginUser(username) {
  await delay();

  if (!username.trim()) fail('INVALID_INPUT');

  const user = users.find(
    (u) => u.username.toLowerCase() === username.trim().toLowerCase()
  );

  if (!user) fail('USER_NOT_FOUND');

  return userResponse(user);
}

export async function getNextScenario(userId) {
  await delay();

  const user = findUser(userId);

  let assignment = [...assignments.values()].find(
    (a) => a.userId === userId && !a.answered
  );

  if (!assignment) {
    const scenario = scenarios[
      user.totalAnswered % scenarios.length
    ];

    assignment = {
      assignmentId: `assignment-${nextAssignmentId++}`,
      userId,
      scenario,
      answered: false,
    };

    assignments.set(assignment.assignmentId, assignment);
  }

  const scenario = assignment.scenario;

  return {
    scenarioId: scenario.scenarioId,
    assignmentId: assignment.assignmentId,
    content: {
      sender: scenario.sender,
      message: scenario.message,
    },
    options: scenario.options.map((option) => ({ ...option })),
    level: user.level,
    roundNumber: user.roundNumber,
    scenarioNumber: user.completedInRound + 1,
  };
}

export async function submitAnswer(userId, assignmentId, optionId) {
  await delay();

  const user = findUser(userId);
  const assignment = assignments.get(assignmentId);

  if (!assignment) fail('ASSIGNMENT_NOT_FOUND');
  if (assignment.userId !== userId) fail('FORBIDDEN');
  if (assignment.answered) fail('ALREADY_ANSWERED');

  const scenario = assignment.scenario;

  if (!scenario.options.some((o) => o.id === optionId)) {
    fail('INVALID_OPTION');
  }

  const isCorrect = scenario.correctOptionIds.includes(optionId);
  const pointsEarned = isCorrect ? 10 : 0;

  assignment.answered = true;

  user.totalAnswered++;
  user.completedInRound++;
  user.totalScore += pointsEarned;

  if (isCorrect) {
    user.totalCorrect++;
    user.correctInRound++;
  } else {
    user.totalWrong++;
    user.wrongInRound++;
  }

  let levelChange = 'none';
  let roundEnded = false;
  let roundSummary = null;

  if (user.wrongInRound >= 5 && user.level > 1) {
    user.level--;
    levelChange = 'down';
    roundEnded = true;
  } else if (user.completedInRound >= 10) {
    if (user.correctInRound >= 8 && user.level < 3) {
      user.level++;
      levelChange = 'up';
    }

    roundEnded = true;

    roundSummary = {
      roundNumber: user.roundNumber,
      completed: user.completedInRound,
      correct: user.correctInRound,
      wrong: user.wrongInRound,
      successRate: user.correctInRound * 10,
      pointsEarned: user.correctInRound * 10,
    };
  }

  if (roundEnded) {
    user.roundNumber++;
    user.completedInRound = 0;
    user.correctInRound = 0;
    user.wrongInRound = 0;
  }

  return {
    isCorrect,
   feedback: scenario.feedbackByOption?.[optionId]
  ?? scenario.feedback,
    correctOptionIds: isCorrect ? [] : [...scenario.correctOptionIds],
    pointsEarned,
    totalScore: user.totalScore,
    level: user.level,
    levelChange,
    roundEnded,
    roundNumber: user.roundNumber,
    completedInRound: user.completedInRound,
    correctInRound: user.correctInRound,
    wrongInRound: user.wrongInRound,
    roundSummary,
  };
}

export async function getProgress(userId) {
  await delay();

  const user = findUser(userId);

  return {
    userId: user.userId,
    username: user.username,
    level: user.level,
    totalScore: user.totalScore,
    totalAnswered: user.totalAnswered,
    totalCorrect: user.totalCorrect,
    totalWrong: user.totalWrong,
    successRate: user.totalAnswered === 0
      ? null
      : Number(
          (100 * user.totalCorrect / user.totalAnswered).toFixed(2)
        ),
    roundNumber: user.roundNumber,
    completedInRound: user.completedInRound,
    correctInRound: user.correctInRound,
    wrongInRound: user.wrongInRound,
  };
}
export async function updateUsername(userId, newUsername) {
  await delay();

  const user = findUser(userId);
  newUsername = newUsername.trim();

  if (!newUsername) fail('INVALID_INPUT');

  const exists = users.some(
    (u) =>
      u.userId !== userId &&
      u.username.toLowerCase() === newUsername.toLowerCase()
  );

  if (exists) fail('USERNAME_TAKEN');

  user.username = newUsername;

  return userResponse(user);
}