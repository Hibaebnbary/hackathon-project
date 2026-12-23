// קובץ האחראי על טיפול בבקשות הקשורות למשתמש:
// הרשמה, התחברות ושליפת נתוני התקדמות.
// הקובץ מקבל את הבקשות, בודק את תקינות הקלט,
// מפעיל את פונקציות השירות ומחזיר תשובות לצד הלקוח.

// ייבוא פונקציות השירות האחראיות לפעולות המשתמש
import 
{
    registerUser,
    loginUser,
    getUserProgress
} from '../services/userService.js';

// ייבוא פונקציות לבדיקת תקינות נתוני המשתמש
import {
    validateUsername,
    validateAgeGroup,
    validateUserId
} from '../validators/userValidator.js';

// ייבוא פונקציה לבדיקת תקינות גוף הבקשה
import { validateRequestBody } from '../validators/requestValidator.js';

// פונקציה לטיפול בבקשת הרשמת משתמש חדש
export async function register(request, response) 
{
    // הפעלת פונקציית בדיקת תקינות גוף הבקשה
    const requestBodyValidationResult = validateRequestBody(request.body);

    // בדיקה האם גוף הבקשה אינו תקין
    if (requestBodyValidationResult.isValid === false)
    {
        // הגדרת קוד שגיאה עבור קלט לא תקין
        response.status(400);

        // שליחת סיבת הכישלון שהתקבלה מפונקציית בדיקת התקינות
        response.json({
            error: "INVALID_INPUT",
            message: requestBodyValidationResult.message
        });

        // סיום הפונקציה בעקבות קלט לא תקין
        return;
    }

    // חילוץ שם המשתמש מגוף הבקשה
    const username = request.body.username;

    // חילוץ קבוצת הגיל מגוף הבקשה
    const ageGroup = request.body.ageGroup;
    // ========================================
    // בדיקת תקינות שם המשתמש
    // ========================================
   // הפעלת פונקציית בדיקת תקינות שם המשתמש
    const usernameValidationResult = validateUsername(username);

    // בדיקה האם שם המשתמש אינו תקין
    if (usernameValidationResult.isValid === false)
    {
        // הגדרת קוד שגיאה עבור קלט לא תקין
        response.status(400);

        // שליחת סיבת הכישלון שהתקבלה מפונקציית בדיקת התקינות
        response.json({
            error: "INVALID_INPUT",
            message: usernameValidationResult.message
        });

        // סיום הפונקציה בעקבות קלט לא תקין
        return;
    }

    // חילוץ שם המשתמש התקין לאחר הסרת הרווחים המיותרים
    const trimmedUsername = usernameValidationResult.trimmedUsername;
    // ========================================
    // בדיקת תקינות קבוצת הגיל
    // ========================================
    // הפעלת פונקציית בדיקת תקינות קבוצת הגיל
    const ageGroupValidationResult = validateAgeGroup(ageGroup);

    // בדיקה האם קבוצת הגיל אינה תקינה
    if (ageGroupValidationResult.isValid === false)
    {
        // הגדרת קוד שגיאה עבור קלט לא תקין
        response.status(400);

        // שליחת סיבת הכישלון שהתקבלה מפונקציית בדיקת התקינות
        response.json({
            error: "INVALID_INPUT",
            message: ageGroupValidationResult.message
        });

        // סיום הפונקציה בעקבות קלט לא תקין
        return;
    }
    // ========================================
    // ביצוע הרשמת המשתמש באמצעות שכבת השירותים
    // ========================================
    // ניסיון לבצע את הרשמת המשתמש תוך אפשרות לטיפול בשגיאות
    try
    {
        // העברת פרטי המשתמש התקינים לפונקציית ההרשמה.
        // await ממתין לסיום פעולת ההרשמה לפני המשך ביצוע הקוד.
        const registeredUser = await registerUser(trimmedUsername, ageGroup);
        // הגדרת קוד הצלחה המציין שנוצר משתמש חדש במערכת
        response.status(201);

        // שליחת נתוני המשתמש החדש לצד הלקוח
        response.json(registeredUser);

    }
    // תפיסת שגיאות שהתרחשו במהלך ניסיון ההרשמה
    catch (error)
    {
        // בדיקה האם קוד השגיאה מציין ששם המשתמש כבר קיים
        if (error.code === "USERNAME_TAKEN")
        {
            // הגדרת קוד שגיאה המציין התנגשות עם משתמש קיים
            response.status(409);

            // שליחת פרטי השגיאה לצד הלקוח
            response.json({
                error: "USERNAME_TAKEN",
                message: "Username already exists"
            });

            // סיום הפונקציה בעקבות כישלון ההרשמה
            return;
        }

        // ========================================
        // טיפול בשגיאות בלתי צפויות במהלך ההרשמה
        // ========================================
        // הדפסת פרטי השגיאה במסוף השרת לצורך איתור תקלות

        console.error("Registration failed:", error);

        // הגדרת קוד שגיאה פנימית בשרת
        response.status(500);

        // שליחת הודעת שגיאה כללית לצד הלקוח
        response.json({
            error: "INTERNAL_ERROR",
            message: "An internal server error occurred"
        });
    }
}
// ========================================
// התחברות משתמש קיים
// ========================================

// פונקציה לטיפול בבקשת התחברות של משתמש קיים
export async function login(request, response)
{
    // הפעלת פונקציית בדיקת תקינות גוף הבקשה
    const requestBodyValidationResult = validateRequestBody(request.body);

    // בדיקה האם גוף הבקשה אינו תקין
    if (requestBodyValidationResult.isValid === false)
    {
        // הגדרת קוד שגיאה עבור קלט לא תקין
        response.status(400);

        // שליחת סיבת הכישלון שהתקבלה מפונקציית בדיקת התקינות
        response.json({
            error: "INVALID_INPUT",
            message: requestBodyValidationResult.message
        });

        // סיום הפונקציה בעקבות קלט לא תקין
        return;
    }

    // חילוץ שם המשתמש מגוף הבקשה
    const username = request.body.username;

        // ========================================
    // בדיקת תקינות שם המשתמש
    // ========================================

    // הפעלת פונקציית בדיקת תקינות שם המשתמש
    const usernameValidationResult = validateUsername(username);

    // בדיקה האם שם המשתמש אינו תקין
    if (usernameValidationResult.isValid === false)
    {
        // הגדרת קוד שגיאה עבור קלט לא תקין
        response.status(400);

        // שליחת סיבת הכישלון שהתקבלה מפונקציית בדיקת התקינות
        response.json({
            error: "INVALID_INPUT",
            message: usernameValidationResult.message
        });

        // סיום הפונקציה בעקבות קלט לא תקין
        return;
    }

    // חילוץ שם המשתמש התקין לאחר הסרת הרווחים המיותרים
    const trimmedUsername = usernameValidationResult.trimmedUsername;

        // ========================================
    // ביצוע התחברות המשתמש באמצעות שכבת השירותים
    // ========================================

    // ניסיון לבצע את התחברות המשתמש תוך אפשרות לטיפול בשגיאות
    try
    {
        // העברת שם המשתמש התקין לפונקציית ההתחברות.
        // await ממתין לסיום פעולת ההתחברות לפני המשך ביצוע הקוד.
        const loggedInUser = await loginUser(trimmedUsername);

        // הגדרת קוד הצלחה עבור התחברות מוצלחת
        response.status(200);

        // שליחת נתוני המשתמש לצד הלקוח
        response.json(loggedInUser);
    }

    // תפיסת שגיאות שהתרחשו במהלך ניסיון ההתחברות
    catch (error)
    {
        // בדיקה האם המשתמש אינו קיים במערכת
        if (error.code === "USER_NOT_FOUND")
        {
            // הגדרת קוד שגיאה המציין שהמשתמש לא נמצא
            response.status(404);

            // שליחת פרטי השגיאה לצד הלקוח
            response.json({
                error: "USER_NOT_FOUND",
                message: "User not found"
            });

            // סיום הפונקציה בעקבות כישלון ההתחברות
            return;
        }

        // ========================================
        // טיפול בשגיאות בלתי צפויות במהלך ההתחברות
        // ========================================

        // הדפסת פרטי השגיאה במסוף השרת לצורך איתור תקלות
        console.error("Login failed:", error);

        // הגדרת קוד שגיאה פנימית בשרת
        response.status(500);

        // שליחת הודעת שגיאה כללית לצד הלקוח
        response.json({
            error: "INTERNAL_ERROR",
            message: "An internal server error occurred"
        });
    }
}

// ========================================
// שליפת נתוני התקדמות המשתמש
// ========================================

// פונקציה לטיפול בבקשת שליפת נתוני התקדמות המשתמש
export async function getProgress(request, response)
{
    // חילוץ מזהה המשתמש מתוך הפרמטרים של כתובת הבקשה
    const userId = request.params.id;

    // ========================================
    // בדיקת תקינות מזהה המשתמש
    // ========================================

    // הפעלת פונקציית בדיקת תקינות מזהה המשתמש
    const userIdValidationResult = validateUserId(userId);

    // בדיקה האם מזהה המשתמש אינו תקין
    if (userIdValidationResult.isValid === false)
    {
        // הגדרת קוד שגיאה עבור קלט לא תקין
        response.status(400);

        // שליחת סיבת הכישלון שהתקבלה מפונקציית בדיקת התקינות
        response.json({
            error: "INVALID_INPUT",
            message: userIdValidationResult.message
        });

        // סיום הפונקציה בעקבות קלט לא תקין
        return;
    }

    // חילוץ מזהה המשתמש התקין לאחר הסרת הרווחים המיותרים
    const trimmedUserId = userIdValidationResult.trimmedUserId;

    // ========================================
    // שליפת נתוני התקדמות המשתמש באמצעות שכבת השירותים
    // ========================================

    // ניסיון לשלוף את נתוני התקדמות המשתמש
    try
    {
        // העברת מזהה המשתמש התקין לפונקציית השירות
        // והמתנה לסיום פעולת השליפה
        const userProgress = await getUserProgress(trimmedUserId);

        // הגדרת קוד הצלחה עבור שליפה מוצלחת
        response.status(200);

        // שליחת נתוני התקדמות המשתמש לצד הלקוח
        response.json(userProgress);
    }
    // תפיסת שגיאות שהתרחשו במהלך השליפה
    catch (error)
    {
        // בדיקה האם המשתמש אינו קיים במערכת
        if (error.code === "USER_NOT_FOUND")
        {
            // הגדרת קוד שגיאה המציין שהמשתמש לא נמצא
            response.status(404);

            // שליחת פרטי השגיאה לצד הלקוח
            response.json({
                error: "USER_NOT_FOUND",
                message: "User not found"
            });

            // סיום הפונקציה בעקבות כישלון השליפה
            return;
        }

        // ========================================
        // טיפול בשגיאות בלתי צפויות במהלך השליפה
        // ========================================

        // הדפסת פרטי השגיאה במסוף השרת לצורך איתור תקלות
        console.error("Getting user progress failed:", error);

        // הגדרת קוד שגיאה פנימית בשרת
        response.status(500);

        // שליחת הודעת שגיאה כללית לצד הלקוח
        response.json({
            error: "INTERNAL_ERROR",
            message: "An internal server error occurred"
        });
    }
}