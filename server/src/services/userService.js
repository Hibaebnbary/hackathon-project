/**
 * שכבת השירותים לניהול משתמשים.
 *
 * הקובץ אחראי על הלוגיקה העסקית הקשורה למשתמשים:
 * - הרשמת משתמש חדש.
 * - כניסת משתמש קיים.
 * - שליפת נתוני ההתקדמות של המשתמש.
 * - חישוב אחוזי ההצלחה של המשתמש.
 * - הכנת נתוני המשתמש להחזרה ללקוח.
 *
 * הקובץ משתמש בשכבת הגישה לנתונים לצורך
 * שליפה ושמירה של נתוני המשתמשים במסד הנתונים.
 */

import {
    createUser,
    findUserByUsername,
    findUserById
} from '../repositories/userRepository.js';

// ========================================
// בניית אובייקט תשובת המשתמש
// ========================================
/**
 * הפונקציה מקבלת אובייקט משתמש ממסד הנתונים.
 * מחזירה אובייקט המכיל את פרטי המשתמש ואת מצב המשחק שלו,
 * בהתאם למבנה שסוכם עם צד הלקוח.
 * משמשת את פונקציות ההרשמה והכניסה למערכת.
 */
function buildUserResponse(user)
{
    // הפונקציה String ממירה ערך למחרוזת ומחזירה אותה.
    // ההמרה נדרשת משום שמזהי המשתמשים מועברים ללקוח כמחרוזות.
    return {
        userId: String(user._id),
        username: user.username,
        ageGroup: user.ageGroup,
        level: user.level,
        totalScore: user.totalScore,
        roundNumber: user.roundNumber,
        completedInRound: user.completedInRound,
        correctInRound: user.correctInRound,
        wrongInRound: user.wrongInRound
    };
}
 // ========================================
// הרשמת משתמש חדש
// ========================================

/**
 * הפונקציה אחראית על הרשמת משתמש חדש במערכת.
 * מקבלת שם משתמש וקבוצת גיל שעברו בדיקות תקינות.
 * בודקת האם שם המשתמש פנוי ויוצרת משתמש חדש במסד הנתונים.
 * מטפלת גם במקרה שבו מתבצעות הרשמות מקבילות באותו שם.
 * מחזירה את פרטי המשתמש ואת מצב המשחק ההתחלתי שלו.
 * במקרה של כישלון, זורקת שגיאה מתאימה.
 */
export async function registerUser(username, ageGroup)
{
    // חיפוש משתמש קיים לפי שם המשתמש
    const existingUser = await findUserByUsername(username);

    // אם שם המשתמש כבר תפוס, זריקת שגיאה מתאימה
    if (existingUser !== null)
    {
        const error = new Error("Username already exists");
        error.code = "USERNAME_TAKEN";
        throw error;
    }

    // הגדרת משתנה לשמירת המשתמש החדש מחוץ לבלוק הטיפול בשגיאות,
    // כדי שניתן יהיה להשתמש בו גם לאחר סיום הבלוק
    let newUser;

    try
    {
        // יצירת המשתמש החדש ושמירתו במסד הנתונים
        newUser = await createUser({
            username: username,
            ageGroup: ageGroup
        });
    }
    catch (error)
    {
        // קוד 11000 מציין הפרת דרישת ייחודיות במסד הנתונים.
        // מצב זה עלול להתרחש כאשר שני משתמשים מנסים
        // להירשם באותו שם במקביל.
        if (error.code === 11000)
        {
            const duplicateError = new Error("Username already exists");
            duplicateError.code = "USERNAME_TAKEN";
            throw duplicateError;
        }

        // העברת כל שגיאה אחרת לשכבת הבקרים
        throw error;
    }

    // בניית אובייקט תשובת המשתמש באמצעות פונקציית העזר
    // והחזרתו לשכבת הבקרים
    return buildUserResponse(newUser);
}

// ========================================
// כניסת משתמש קיים
// ========================================

/**
 * הפונקציה אחראית על כניסת משתמש קיים למערכת.
 * מקבלת שם משתמש שעבר בדיקות תקינות.
 * מחפשת את המשתמש במסד הנתונים ומחזירה את פרטיו
 * ואת מצב המשחק האחרון שנשמר עבורו.
 * אם המשתמש אינו קיים, זורקת שגיאה מתאימה.
 * הפונקציה אינה משנה נתונים במסד הנתונים.
 */
export async function loginUser(username)
{
    // חיפוש המשתמש במסד הנתונים לפי שם המשתמש
    const existingUser = await findUserByUsername(username);

    // אם המשתמש לא נמצא, זריקת שגיאה מתאימה
    if (existingUser === null)
    {
        const error = new Error("User not found");
        error.code = "USER_NOT_FOUND";
        throw error;
    }

    // בניית אובייקט תשובת המשתמש באמצעות פונקציית העזר
    // והחזרתו לשכבת הבקרים
    return buildUserResponse(existingUser);
}

// ========================================
// חישוב אחוזי הצלחה
// ========================================

/**
 * הפונקציה מקבלת את מספר התשובות הנכונות
 * ואת מספר התשובות הכולל של המשתמש.
 * מחשבת את אחוז ההצלחה ומעגלת אותו
 * לעד שתי ספרות אחרי הנקודה העשרונית.
 * אם המשתמש עדיין לא ענה על שאלות, מחזירה null.
 */
function calculateSuccessRate(totalCorrect, totalAnswered)
{
    // מניעת חלוקה באפס כאשר המשתמש טרם ענה על שאלות
    if (totalAnswered === 0)
    {
        return null;
    }

    // חישוב אחוז ההצלחה
    const successRate = (totalCorrect / totalAnswered) * 100;

    // הכפלה ב-100 לצורך הזזת הנקודה העשרונית שתי ספרות ימינה
    const scaledSuccessRate = successRate * 100;

    // הפונקציה Math.round מעגלת מספר למספר השלם הקרוב ביותר
    const roundedSuccessRate = Math.round(scaledSuccessRate);

    // חלוקה ב-100 לצורך החזרת הנקודה העשרונית למקומה
    // והחזרת אחוז ההצלחה המעוגל
    return roundedSuccessRate / 100;
}

// ========================================
// שליפת נתוני ההתקדמות של המשתמש
// ========================================

/**
 * הפונקציה מקבלת מזהה משתמש שעבר בדיקות תקינות.
 * מחפשת את המשתמש במסד הנתונים.
 * מחשבת את אחוז ההצלחה המצטבר שלו.
 * מחזירה את נתוני ההתקדמות המצטברים
 * ואת מצב הסבב הנוכחי בהתאם למבנה שסוכם עם צד הלקוח.
 * אם המשתמש אינו קיים, זורקת שגיאה מתאימה.
 * הפונקציה אינה משנה נתונים במסד הנתונים.
 */
export async function getUserProgress(userId)
{
    // חיפוש המשתמש במסד הנתונים לפי המזהה שלו
    const existingUser = await findUserById(userId);

    // אם המשתמש לא נמצא, זריקת שגיאה מתאימה
    if (existingUser === null)
    {
        const error = new Error("User not found");
        error.code = "USER_NOT_FOUND";
        throw error;
    }

    // חישוב אחוז ההצלחה המצטבר באמצעות פונקציית העזר
    const successRate = calculateSuccessRate(
        existingUser.totalCorrect,
        existingUser.totalAnswered
    );

    // החזרת נתוני ההתקדמות בהתאם למבנה שסוכם עם צד הלקוח
    // הפונקציה String ממירה את מזהה המשתמש למחרוזת
    return {
        userId: String(existingUser._id),
        username: existingUser.username,
        level: existingUser.level,
        totalScore: existingUser.totalScore,
        totalAnswered: existingUser.totalAnswered,
        totalCorrect: existingUser.totalCorrect,
        totalWrong: existingUser.totalWrong,
        successRate: successRate,
        roundNumber: existingUser.roundNumber,
        completedInRound: existingUser.completedInRound,
        correctInRound: existingUser.correctInRound,
        wrongInRound: existingUser.wrongInRound
    };
}