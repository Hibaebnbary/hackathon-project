// קובץ האחראי על טיפול בבקשות לקבלת הסיטואציה הבאה במשחק.
// הקובץ מקבל את הבקשה, בודק את תקינות הקלט,
// מפעיל את פונקציית השירות ומחזיר תשובה מתאימה לצד הלקוח.

// ייבוא פונקציית השירות לקבלת הסיטואציה הבאה עבור המשתמש
import { getNextScenarioForUser } from '../services/scenarioService.js';

// ייבוא פונקציה לבדיקת תקינות מזהה המשתמש
import { validateUserId } from '../validators/userValidator.js';

// ייבוא פונקציה לבדיקת תקינות גוף הבקשה
import { validateRequestBody } from '../validators/requestValidator.js';

// ========================================
// קבלת הסיטואציה הבאה
// ========================================

// פונקציה לטיפול בבקשת קבלת הסיטואציה הבאה
export async function getNextScenario(request, response)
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

    // חילוץ מזהה המשתמש מתוך גוף הבקשה
    const userId = request.body.userId;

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
    // קבלת הסיטואציה הבאה באמצעות שכבת השירותים
    // ========================================

    // ניסיון לקבל את הסיטואציה הבאה עבור המשתמש
    try
    {
        // העברת מזהה המשתמש התקין לפונקציית השירות
        // והמתנה לקבלת הסיטואציה הבאה
        const nextScenario = await getNextScenarioForUser(trimmedUserId);

        // הגדרת קוד הצלחה עבור קבלת הסיטואציה
        response.status(200);

        // שליחת הסיטואציה לצד הלקוח
        response.json(nextScenario);
    }
        
    // תפיסת שגיאות שהתרחשו במהלך קבלת הסיטואציה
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

            // סיום הפונקציה בעקבות הכישלון
            return;
        }

        // בדיקה האם לא ניתן להשיג סיטואציה מתאימה
        if (error.code === "SCENARIO_UNAVAILABLE")
        {
            // הגדרת קוד שגיאה המציין שהשירות אינו זמין
            response.status(503);

            // שליחת פרטי השגיאה לצד הלקוח
            response.json({
                error: "SCENARIO_UNAVAILABLE",
                message: "No suitable scenario is available"
            });

            // סיום הפונקציה בעקבות הכישלון
            return;
        }

        // ========================================
        // טיפול בשגיאות בלתי צפויות
        // ========================================

        // הדפסת פרטי השגיאה במסוף השרת לצורך איתור תקלות
        console.error("Getting next scenario failed:", error);

        // הגדרת קוד שגיאה פנימית בשרת
        response.status(500);

        // שליחת הודעת שגיאה כללית לצד הלקוח
        response.json({
            error: "INTERNAL_ERROR",
            message: "An internal server error occurred"
        });
    }
}

