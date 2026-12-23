/**
 * שכבת השירותים לטיפול בתשובות המשתמש.
 *
 * הקובץ אחראי על הלוגיקה העסקית של המשחק:
 * - בדיקת תקינות הגשת התשובה.
 * - בדיקת נכונות התשובה שנבחרה.
 * - חישוב הניקוד ועדכון נתוני ההתקדמות.
 * - ניהול המעבר בין רמות וסבבים.
 * - בניית סיכום סבב בעת הצורך.
 * - שמירת התשובה ומצב המשתמש המעודכן.
 * - הכנת נתוני התשובה להחזרה ללקוח.
 *
 * הקובץ משתמש בשכבת הגישה לנתונים לצורך
 * שליפה ושמירה של נתוני המשחק במסד הנתונים.
 */

import { findUserById } from '../repositories/userRepository.js';
import { findAssignmentById } from '../repositories/assignmentRepository.js';
import { findScenarioById } from '../repositories/scenarioRepository.js';
import { submitAttemptAndUpdateProgress } from '../repositories/attemptRepository.js';
import { calculateSuccessRate } from '../utils/gameUtils.js';

// ========================================
// בדיקת תקינות הגשת התשובה
// ========================================

/**
 * הפונקציה מקבלת מזהה משתמש ומזהה שיוך
 * שעברו בדיקות תקינות בשכבת הבקרים.
 * בודקת את קיום המשתמש והשיוך במסד הנתונים,
 * את בעלות המשתמש על השיוך ואת מצב השיוך.
 * שולפת את הסיטואציה המקורית ומחזירה
 * את אובייקטי המשתמש, השיוך והסיטואציה.
 * במקרה של כישלון, זורקת שגיאה מתאימה.
 * הפונקציה אינה משנה נתונים במסד הנתונים.
 */
async function validateAttemptContext(userId, assignmentId)
{
    // חיפוש המשתמש במסד הנתונים
    const user = await findUserById(userId);

    // בדיקה שהמשתמש קיים
    if (user === null)
    {
        const error = new Error("User not found");
        error.code = "USER_NOT_FOUND";
        throw error;
    }

    // חיפוש השיוך במסד הנתונים
    const assignment = await findAssignmentById(assignmentId);

    // בדיקה שהשיוך קיים
    if (assignment === null)
    {
        const error = new Error("Assignment not found");
        error.code = "ASSIGNMENT_NOT_FOUND";
        throw error;
    }

    // בדיקה שהשיוך שייך למשתמש שהגיש את התשובה.
    // הפונקציה String ממירה ערך למחרוזת,
    // כדי לאפשר השוואה בין מזהה ממסד הנתונים
    // לבין מזהה המשתמש שהתקבל מהלקוח.
    if (String(assignment.userId) !== String(user._id))
    {
        const error = new Error("Assignment does not belong to the user");
        error.code = "FORBIDDEN";
        throw error;
    }

    // בדיקה שהמשתמש עדיין לא ענה על הסיטואציה
    if (assignment.status !== "pending")
    {
        const error = new Error("Assignment has already been answered");
        error.code = "ALREADY_ANSWERED";
        throw error;
    }

    // שליפת הסיטואציה המקורית לפי המזהה השמור בשיוך
    const scenario = await findScenarioById(assignment.scenarioId);

    // בדיקה שהסיטואציה המקורית קיימת
    if (scenario === null)
    {
        const error = new Error("Assigned scenario not found");
        error.code = "SCENARIO_NOT_FOUND";
        throw error;
    }

    // החזרת הנתונים הדרושים להמשך הטיפול בתשובה
    return {
        user: user,
        assignment: assignment,
        scenario: scenario
    };
}
// ========================================
// איתור אפשרות התשובה שנבחרה
// ========================================

/**
 * הפונקציה מקבלת אובייקט סיטואציה
 * ואת מזהה אפשרות התשובה שהמשתמש בחר.
 * מחפשת את האפשרות במערך אפשרויות התשובה
 * ומחזירה את אובייקט האפשרות שנבחרה.
 * אם האפשרות אינה קיימת, זורקת שגיאה מתאימה.
 */

function findSelectedOption(scenario, optionId)
{
    // לולאת for...of עוברת על איברי המערך עצמם
    // ולא על האינדקסים שלהם.
    for (const option of scenario.options)
    {
        // בדיקה האם מזהה האפשרות תואם למזהה שהתקבל
        if (option.id === optionId)
        {
            return option;
        }
    }

    // אם לא נמצאה אפשרות מתאימה, זריקת שגיאה
    const error = new Error("Invalid answer option");
    error.code = "INVALID_OPTION";
    throw error;
}

// ========================================
// בניית סיכום הסבב
// ========================================

/**
 * הפונקציה מקבלת את מספר הסבב שהסתיים
 * ואת מוני התשובות המעודכנים של אותו סבב.
 * מחשבת את אחוז ההצלחה ואת הניקוד שנצבר בסבב.
 * מחזירה אובייקט סיכום בהתאם למבנה
 * התשובה שהוגדר עבור צד הלקוח.
 */
function buildRoundSummary(roundNumber, completedInRound,
                           correctInRound, wrongInRound)
{
    // חישוב אחוז ההצלחה באמצעות פונקציית העזר המשותפת
    const successRate = calculateSuccessRate(
        correctInRound, completedInRound
    );

    // חישוב הניקוד שנצבר בסבב בלבד.
    // כל תשובה נכונה מעניקה 10 נקודות.
    const pointsEarned = correctInRound * 10;

    // בניית אובייקט סיכום הסבב
    return {
        roundNumber: roundNumber,
        completed: completedInRound,
        correct: correctInRound,
        wrong: wrongInRound,
        successRate: successRate,
        pointsEarned: pointsEarned
    };
}
// ========================================
// חישוב מצב המשתמש המעודכן
// ========================================

/**
 * הפונקציה מקבלת את מצב המשתמש הנוכחי
 * ואת נכונות התשובה שנבחרה.
 * מחשבת את הניקוד ואת מוני ההתקדמות המעודכנים,
 * בודקת האם נדרש מעבר רמה או סיום סבב,
 * ובונה סיכום סבב במידת הצורך.
 * מחזירה את מצב המשתמש המעודכן
 * ואת פרטי השינויים בעקבות התשובה.
 * הפונקציה אינה שומרת נתונים במסד הנתונים.
 */
function calculateUpdatedUserState(user, isCorrect)
{
    // אתחול הניקוד עבור התשובה הנוכחית
    let pointsEarned = 0;

    // יצירת אובייקט המכיל את מצב המשתמש המעודכן.
    // בשלב הראשון מעדכנים את מספר התשובות הכולל
    // ואת מספר התשובות בסבב הנוכחי.
    const updatedUserState = {
        level: user.level,
        totalScore: user.totalScore,
        totalAnswered: user.totalAnswered + 1,
        totalCorrect: user.totalCorrect,
        totalWrong: user.totalWrong,
        roundNumber: user.roundNumber,
        completedInRound: user.completedInRound + 1,
        correctInRound: user.correctInRound,
        wrongInRound: user.wrongInRound
    };

    // עדכון הניקוד והמונים בהתאם לנכונות התשובה
    if (isCorrect)
    {
        pointsEarned = 10;
        updatedUserState.totalScore += pointsEarned;
        updatedUserState.totalCorrect++;
        updatedUserState.correctInRound++;
    }
    else
    {
        updatedUserState.totalWrong++;
        updatedUserState.wrongInRound++;
    }

    // אתחול המשתנים המתארים את השינויים בסבב וברמה
    let levelChange = "none";
    let roundEnded = false;
    let roundSummary = null;

    // בדיקת ירידת רמה.
    // לירידת רמה יש עדיפות על סיום סבב רגיל.
    if (updatedUserState.wrongInRound >= 5 &&
        updatedUserState.level > 1)
    {
        updatedUserState.level--;
        levelChange = "down";
        roundEnded = true;
    }

    // בדיקת סיום סבב רגיל לאחר עשר תשובות
    else if (updatedUserState.completedInRound === 10)
    {
        roundEnded = true;

        // בניית סיכום הסבב לפני איפוס המונים
        roundSummary = buildRoundSummary(
            updatedUserState.roundNumber,
            updatedUserState.completedInRound,
            updatedUserState.correctInRound,
            updatedUserState.wrongInRound
        );

        // בדיקה האם המשתמש זכאי לעלות רמה
        if (updatedUserState.correctInRound >= 8 &&
            updatedUserState.level < 3)
        {
            updatedUserState.level++;
            levelChange = "up";
        }
    }

    // מעבר לסבב חדש במקרה של סיום סבב
    if (roundEnded)
    {
        updatedUserState.roundNumber++;

        // איפוס מוני הסבב בלבד.
        // הניקוד והמונים המצטברים נשמרים.
        updatedUserState.completedInRound = 0;
        updatedUserState.correctInRound = 0;
        updatedUserState.wrongInRound = 0;
    }

    // החזרת מצב המשתמש ופרטי השינויים במשחק
    return {
        updatedUserState: updatedUserState,
        pointsEarned: pointsEarned,
        levelChange: levelChange,
        roundEnded: roundEnded,
        roundSummary: roundSummary
    };
}
// ========================================
// בניית התשובה לצד הלקוח
// ========================================

/**
 * הפונקציה מקבלת את הסיטואציה המקורית,
 * את אפשרות התשובה שנבחרה, את תוצאות החישוב
 * ואת מצב המשתמש לאחר השמירה במסד הנתונים.
 * במקרה של תשובה שגויה, אוספת את מזהי
 * כל אפשרויות התשובה הנכונות.
 * מחזירה אובייקט בהתאם למבנה התשובה
 * שהוגדר עבור צד הלקוח.
 */
function buildAttemptResponse(scenario, selectedOption,
                              calculationResult, updatedUser)
{
    // יצירת מערך עבור מזהי התשובות הנכונות
    const correctOptionIds = [];

    // במקרה של תשובה שגויה, איתור כל התשובות הנכונות
    if (selectedOption.isCorrect === false)
    {
        for (const option of scenario.options)
        {
            if (option.isCorrect === true)
            {
                // הפונקציה push מוסיפה איבר לסוף המערך
                correctOptionIds.push(option.id);
            }
        }
    }

    // בניית אובייקט התשובה לצד הלקוח
    return {
        isCorrect: selectedOption.isCorrect,
        feedback: selectedOption.feedback,
        correctOptionIds: correctOptionIds,
        pointsEarned: calculationResult.pointsEarned,
        totalScore: updatedUser.totalScore,
        level: updatedUser.level,
        levelChange: calculationResult.levelChange,
        roundEnded: calculationResult.roundEnded,
        roundNumber: updatedUser.roundNumber,
        completedInRound: updatedUser.completedInRound,
        correctInRound: updatedUser.correctInRound,
        wrongInRound: updatedUser.wrongInRound,
        roundSummary: calculationResult.roundSummary
    };
}
// ========================================
// ניהול הגשת התשובה
// ========================================

/**
 * הפונקציה מקבלת מזהה משתמש, מזהה שיוך
 * ומזהה אפשרות התשובה שנבחרה.
 * מנהלת את התהליך המלא של הגשת התשובה:
 * בדיקת תקינות, איתור התשובה, חישוב הניקוד
 * ועדכון מצב המשתמש.
 * שומרת את התשובה ואת ההתקדמות במסד הנתונים
 * ומחזירה את התוצאה בהתאם למבנה התשובה
 * שהוגדר עבור צד הלקוח.
 */
export async function submitUserAttempt(userId, assignmentId, optionId)
{
    // בדיקת תקינות ההגשה ושליפת הנתונים הדרושים
    const attemptContext = await validateAttemptContext(
        userId, assignmentId
    );

    // איתור אפשרות התשובה שנבחרה
    const selectedOption = findSelectedOption(
        attemptContext.scenario, optionId
    );

    // חישוב הניקוד ומצב המשתמש המעודכן
    const calculationResult = calculateUpdatedUserState(
        attemptContext.user, selectedOption.isCorrect
    );

    // משתנה לשמירת תוצאת הפעולה במסד הנתונים
    let savedResult;

    try
    {
        // שמירת התשובה, סגירת השיוך ועדכון המשתמש
        // כחלק מפעולה אטומית אחת במסד הנתונים
        savedResult = await submitAttemptAndUpdateProgress({
            assignmentId: String(attemptContext.assignment._id),
            userId: String(attemptContext.user._id),
            category: attemptContext.scenario.category,
            selectedOptionId: selectedOption.id,
            isCorrect: selectedOption.isCorrect,
            pointsEarned: calculationResult.pointsEarned,
            updatedUserState: calculationResult.updatedUserState,

            // מספר התשובות לפני העדכון.
            // משמש לזיהוי שינוי מקביל במצב המשתמש.
            expectedTotalAnswered: attemptContext.user.totalAnswered
        });
    }
    catch (error)
    {
        // המרת שגיאות המעידות על הגשה כפולה
        // לקוד השגיאה שהוגדר מול צד הלקוח
        if (error.code === "DUPLICATE_ATTEMPT" ||
            error.code === "ASSIGNMENT_NOT_PENDING" ||
            error.code === "ASSIGNMENT_ALREADY_COMPLETED")
        {
            const attemptError = new Error(
                "Assignment has already been answered"
            );
            attemptError.code = "ALREADY_ANSWERED";
            throw attemptError;
        }

        // המרת שגיאת בעלות על השיוך
        if (error.code === "ASSIGNMENT_FORBIDDEN")
        {
            const attemptError = new Error(
                "Assignment does not belong to the user"
            );
            attemptError.code = "FORBIDDEN";
            throw attemptError;
        }

        // העברת יתר השגיאות לשכבת הבקרים
        throw error;
    }

    // בניית התשובה ללקוח רק לאחר שמירה מוצלחת
    return buildAttemptResponse(
        attemptContext.scenario,
        selectedOption,
        calculationResult,
        savedResult.user
    );
}