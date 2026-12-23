/**
 * קובץ זה אחראי על ניהול הסיטואציות במשחק.
 *
 * תחומי אחריות:
 * - החזרת סיטואציה פתוחה קיימת למשתמש.
 * - זיהוי נושאים שבהם המשתמש מתקשה.
 * - יצירת סיטואציות בהתאם לגיל, לרמה ולהתקדמות המשתמש.
 * - בדיקת תקינות ושמירת סיטואציות חדשות.
 * - שימוש בסיטואציות חלופיות במקרה של כישלון ביצירה.
 * - שיוך סיטואציות למשתמשים ומניעת שיוכים כפולים.
 * - בניית תשובה לצד הלקוח ללא חשיפת הפתרונות.
 */
import {
    getPendingAssignmentByUser,
    createAssignment
} from '../repositories/assignmentRepository.js';
import {
    findScenarioById,
    getRecentScenarioSummaries,
    createScenario,
    findUnseenFallbackScenario,
    findWrongPastFallbackScenario
} from '../repositories/scenarioRepository.js';
import { getCategoryStatsByUser } from '../repositories/attemptRepository.js';
import { calculateSuccessRate } from '../utils/gameUtils.js';
import { generateScenario } from '../ai/scenarioGenerator.js';
import { validateScenario } from '../ai/scenarioValidator.js';
import { findUserById } from '../repositories/userRepository.js';
// ==================================================
// בניית תשובת סיטואציה לצד הלקוח
// ==================================================

/**
 * הפונקציה מקבלת סיטואציה מלאה ואת השיוך שלה למשתמש.
 *
 * הפונקציה מחזירה אובייקט המכיל רק את המידע
 * הנדרש להצגת הסיטואציה בצד הלקוח,
 * ללא חשיפת התשובות הנכונות והמשובים.
 */
function buildScenarioResponse(scenario, assignment) {

    // יצירת מערך אפשרויות ללא חשיפת הפתרונות
    const publicOptions = [];

    for (const option of scenario.options) {
        publicOptions.push({
            id: option.id,
            text: option.text
        });
    }

    // בניית מבנה התשובה בהתאם לאפיון
    return {
        scenarioId: String(scenario._id),
        assignmentId: String(assignment._id),

        content: {
            sender: scenario.content.sender,
            message: scenario.content.message
        },

        options: publicOptions,
        level: scenario.level,
        roundNumber: assignment.roundNumber,
        scenarioNumber: assignment.scenarioNumber
    };
}
// ==================================================
// שליפת סיטואציה פתוחה קיימת
// ==================================================

/**
 * הפונקציה מקבלת מזהה משתמש ובודקת אם קיימת
 * סיטואציה ששויכה אליו וטרם נענתה.
 *
 * אם קיימת סיטואציה פתוחה, הפונקציה מחזירה
 * תשובה מוכנה להצגה בצד הלקוח.
 *
 * אם לא קיים שיוך פתוח, הפונקציה מחזירה null.
 * אם הסיטואציה המשויכת אינה קיימת, נזרקת שגיאה.
 */
async function getExistingPendingScenario(userId) {

    // חיפוש שיוך פתוח של המשתמש
    const pendingAssignment =
        await getPendingAssignmentByUser(userId);

    // אם אין שיוך פתוח, ניתן להמשיך ליצירת סיטואציה חדשה
    if (pendingAssignment === null) {
        return null;
    }

    // שליפת הסיטואציה המקושרת לשיוך
    const scenario = await findScenarioById(
        String(pendingAssignment.scenarioId)
    );

    // בדיקה שהסיטואציה המשויכת אכן קיימת
    if (scenario === null) {
        const error = new Error("Assigned scenario not found");
        error.code = "SCENARIO_NOT_FOUND";
        throw error;
    }

    // בניית תשובה ללא חשיפת הפתרונות
    return buildScenarioResponse(scenario, pendingAssignment);
}
// ==================================================
// חישוב הנושאים החלשים של המשתמש
// ==================================================

/**
 * הפונקציה מקבלת אובייקט משתמש ומזהה את הנושאים
 * שבהם אחוז ההצלחה שלו נמוך מ-70 אחוז.
 *
 * בסבב הראשון לא ניתנת עדיפות לנושאים מסוימים.
 *
 * החל מהסבב השני, הפונקציה מחזירה עד שלושה
 * נושאים חלשים, לפי סדר עולה של אחוזי ההצלחה.
 */
async function calculateWeakCategories(user) {

    // בסבב הראשון נשמור על גיוון ללא העדפת נושאים
    if (user.roundNumber === 1) {
        return [];
    }

    // שליפת נתוני ההצלחה של המשתמש לפי קטגוריה
    const categoryStats = await getCategoryStatsByUser(
        String(user._id)
    );

    // הגדרת הסף לזיהוי נושא חלש
    const weakCategoryThreshold = 70;

    // הגדרת מספר הנושאים החלשים המרבי
    const maxWeakCategories = 3;

    // מערך לשמירת הנושאים החלשים ואחוזי ההצלחה שלהם
    const weakCategories = [];

    for (const categoryStat of categoryStats) {

        // חישוב מספר התשובות הכולל בנושא
        const totalAnswered =
            categoryStat.correctCount + categoryStat.wrongCount;

        // חישוב אחוז ההצלחה בנושא
        const successRate = calculateSuccessRate(
            categoryStat.correctCount,
            totalAnswered
        );

        // שמירת הנושא אם אחוז ההצלחה נמוך מהסף
        if (successRate !== null &&
            successRate < weakCategoryThreshold) {

            weakCategories.push({
                category: categoryStat.category,
                successRate: successRate
            });
        }
    }

    // sort ממיינת את המערך עצמו לפי פונקציית השוואה.
    // חיסור אחוזי ההצלחה יוצר מיון מהנמוך לגבוה.
    weakCategories.sort(function (firstCategory, secondCategory) {
        return firstCategory.successRate -
               secondCategory.successRate;
    });

    // מערך התוצאה יכיל רק את שמות הקטגוריות
    const selectedCategories = [];

    for (let index = 0;
         index < weakCategories.length && index < maxWeakCategories;
         index++) {

        selectedCategories.push(weakCategories[index].category);
    }

    return selectedCategories;
}
// ==================================================
// יצירת סיטואציה חדשה ושמירתה
// ==================================================

/**
 * הפונקציה מקבלת אובייקט משתמש ומערך נושאים חלשים.
 *
 * הפונקציה שולפת תקצירי סיטואציות קודמות,
 * יוצרת סיטואציה בהתאם למאפייני המשתמש,
 * בודקת את תקינותה ושומרת אותה במסד הנתונים.
 *
 * הפונקציה מחזירה את הסיטואציה שנשמרה.
 * במקרה של כישלון נזרקת שגיאה.
 */
async function generateAndSaveScenario(user, weakCategories) {

    // שליפת תקצירי עשר הסיטואציות האחרונות
    const previousScenarios = await getRecentScenarioSummaries(
        String(user._id),
        10
    );

    // יצירת סיטואציה בהתאם למאפייני המשתמש
    const generatedScenario = await generateScenario({
        ageGroup: user.ageGroup,
        level: user.level,
        weakCategories: weakCategories,
        previousScenarios: previousScenarios
    });

    // בדיקה נוספת של תקינות הסיטואציה והתאמתה למשתמש
    const validationResult = validateScenario(
        generatedScenario,
        {
            ageGroup: user.ageGroup,
            level: user.level
        }
    );

    // מניעת שמירה של סיטואציה שאינה תקינה
    if (validationResult.valid === false) {
        const error = new Error("Generated scenario is invalid");
        error.code = "INVALID_GENERATED_SCENARIO";
        throw error;
    }

    // שמירת הסיטואציה התקינה במסד הנתונים
    const savedScenario = await createScenario(generatedScenario);

    return savedScenario;
}
// ==================================================
// שליפת סיטואציה חלופית
// ==================================================

/**
 * הפונקציה מקבלת אובייקט משתמש ומחפשת סיטואציה
 * חלופית המתאימה לקבוצת הגיל ולרמת הקושי שלו.
 *
 * תחילה ניתנת עדיפות לסיטואציה שהמשתמש טרם ראה.
 * אם לא נמצאה, מחפשים סיטואציה שבה טעה בעבר.
 *
 * אם לא נמצאה סיטואציה מתאימה, נזרקת שגיאה.
 */
async function getFallbackScenario(user) {

    // בניית נתוני החיפוש בהתאם למאפייני המשתמש
    const searchCriteria = {
        userId: String(user._id),
        ageGroup: user.ageGroup,
        level: user.level
    };

    // חיפוש סיטואציה שהמשתמש טרם ראה
    const unseenScenario = await findUnseenFallbackScenario(
        searchCriteria
    );

    if (unseenScenario !== null) {
        return unseenScenario;
    }

    // חיפוש סיטואציה שבה המשתמש טעה בעבר
    const wrongPastScenario = await findWrongPastFallbackScenario(
        searchCriteria
    );

    if (wrongPastScenario !== null) {
        return wrongPastScenario;
    }

    // לא נמצאה סיטואציה חלופית מתאימה
    const error = new Error("No suitable scenario available");
    error.code = "SCENARIO_UNAVAILABLE";
    throw error;
}
// ==================================================
// שיוך סיטואציה למשתמש
// ==================================================

/**
 * הפונקציה מקבלת אובייקט משתמש וסיטואציה קיימת.
 *
 * הפונקציה בודקת אם כבר נוצר שיוך פתוח למשתמש
 * ואם מצב המשתמש השתנה במהלך יצירת הסיטואציה.
 *
 * אם ניתן ליצור שיוך חדש, הפונקציה שומרת אותו
 * ומחזירה תשובה מוכנה לצד הלקוח.
 *
 * במקרה של ניסיון ליצור שיוך כפול,
 * הפונקציה מנסה להחזיר את השיוך הקיים.
 */
async function createScenarioAssignment(user, scenario) {

    const userId = String(user._id);

    // בדיקה אם נוצר שיוך פתוח במהלך יצירת הסיטואציה
    const existingResponse = await getExistingPendingScenario(userId);

    if (existingResponse !== null) {
        return existingResponse;
    }

    // שליפה חוזרת של המשתמש לקבלת מצבו העדכני
    const currentUser = await findUserById(userId);

    if (currentUser === null) {
        const error = new Error("User not found");
        error.code = "USER_NOT_FOUND";
        throw error;
    }

    // בדיקה שמצב המשתמש לא השתנה במהלך יצירת הסיטואציה
    if (currentUser.totalAnswered !== user.totalAnswered ||
        currentUser.level !== user.level ||
        currentUser.roundNumber !== user.roundNumber ||
        currentUser.completedInRound !== user.completedInRound) {

        const error = new Error("User state has changed");
        error.code = "STALE_USER_STATE";
        throw error;
    }

    // חישוב מספר הסיטואציה הבאה בסבב
    const scenarioNumber = currentUser.completedInRound + 1;

    let newAssignment;

    try {

        // יצירת שיוך חדש במסד הנתונים
        newAssignment = await createAssignment({
            userId: userId,
            scenarioId: String(scenario._id),
            roundNumber: currentUser.roundNumber,
            scenarioNumber: scenarioNumber
        });

    } catch (error) {

        // קוד 11000 מציין הפרת אילוץ ייחודיות ב-MongoDB
        if (error.code === 11000) {

            // ייתכן שבקשה מקבילה כבר יצרה שיוך פתוח
            const pendingResponse =
                await getExistingPendingScenario(userId);

            if (pendingResponse !== null) {
                return pendingResponse;
            }
        }

        // העברת שגיאה שלא ניתן לטפל בה כאן
        throw error;
    }

    // בניית תשובה המתארת את הסיטואציה ששויכה
    return buildScenarioResponse(scenario, newAssignment);
}
// ==================================================
// קבלת הסיטואציה הבאה עבור המשתמש
// ==================================================

/**
 * הפונקציה מקבלת מזהה משתמש ומחזירה את הסיטואציה
 * הבאה עבורו בהתאם למצבו הנוכחי במשחק.
 *
 * אם קיימת סיטואציה פתוחה, היא מוחזרת ללא יצירה חדשה.
 *
 * אחרת, נוצרת סיטואציה המותאמת למשתמש.
 * במקרה של כישלון ביצירה, נשלפת סיטואציה חלופית.
 *
 * לבסוף, הסיטואציה משויכת למשתמש ומוחזרת
 * במבנה המתאים לצד הלקוח.
 */
export async function getNextScenarioForUser(userId) {

    // שליפת המשתמש ממסד הנתונים
    const user = await findUserById(userId);

    // בדיקה שהמשתמש קיים
    if (user === null) {
        const error = new Error("User not found");
        error.code = "USER_NOT_FOUND";
        throw error;
    }

    // בדיקה אם קיימת סיטואציה פתוחה
    const existingResponse =
        await getExistingPendingScenario(userId);

    // החזרת הסיטואציה הקיימת ללא יצירת סיטואציה חדשה
    if (existingResponse !== null) {
        return existingResponse;
    }

    // חישוב הנושאים החלשים של המשתמש
    const weakCategories = await calculateWeakCategories(user);

    let scenario;

    try {

        // יצירת סיטואציה חדשה ושמירתה
        scenario = await generateAndSaveScenario(
            user,
            weakCategories
        );

    } catch (error) {

        // שימוש בסיטואציה חלופית רק במקרה של
        // כישלון ביצירת הסיטואציה או בבדיקת תקינותה
        if (error.code === "AI_GENERATION_FAILED" ||
            error.code === "INVALID_GENERATED_SCENARIO") {

            scenario = await getFallbackScenario(user);

        } else {

            // העברת שגיאות אחרות לטיפול בשכבת הבקרים
            throw error;
        }
    }

    // שיוך הסיטואציה למשתמש והחזרת התשובה
    return await createScenarioAssignment(user, scenario);
}
