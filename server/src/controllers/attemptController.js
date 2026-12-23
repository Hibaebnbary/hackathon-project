// קובץ האחראי על טיפול בבקשות לשליחת תשובות לסיטואציות במשחק.
// הקובץ מקבל את הבקשה, בודק את תקינות הקלט,
// מפעיל את פונקציית השירות לטיפול בתשובת המשתמש
// ומחזיר את תוצאות המענה או הודעת שגיאה לצד הלקוח.

// ייבוא פונקציה לבדיקת תקינות גוף הבקשה
import { validateRequestBody } from '../validators/requestValidator.js';

// ייבוא פונקציה לבדיקת תקינות מזהה המשתמש
import { validateUserId } from '../validators/userValidator.js';

// ייבוא פונקציות לבדיקת תקינות נתוני המענה
import { validateAssignmentId, validateOptionId } from '../validators/attemptValidator.js';

// ייבוא פונקציית השירות לעיבוד תשובת המשתמש
import { submitUserAttempt } from '../services/attemptService.js';

// ========================================
// טיפול בשליחת תשובה לסיטואציה
// ========================================

// פונקציה המטפלת בבקשה לשליחת תשובת המשתמש
export async function submitAttempt(request, response)
{
    // בדיקת תקינות גוף הבקשה
    const bodyValidationResult = validateRequestBody(request.body);

    // במקרה שגוף הבקשה אינו תקין
    if (bodyValidationResult.isValid === false)
    {
        response.status(400);
        response.json({
            error: "INVALID_INPUT",
            message: bodyValidationResult.message
        });
        return;
    }

        // חילוץ המזהים מגוף הבקשה
    const userId = request.body.userId;
    const assignmentId = request.body.assignmentId;
    const optionId = request.body.optionId;

    // בדיקת תקינות מזהה המשתמש
    const userIdValidationResult = validateUserId(userId);

    if (userIdValidationResult.isValid === false)
    {
        response.status(400);
        response.json({
            error: "INVALID_INPUT",
            message: userIdValidationResult.message
        });
        return;
    }

    // בדיקת תקינות מזהה השיוך
    const assignmentIdValidationResult = validateAssignmentId(assignmentId);

    if (assignmentIdValidationResult.isValid === false)
    {
        response.status(400);
        response.json({
            error: "INVALID_INPUT",
            message: assignmentIdValidationResult.message
        });
        return;
    }

    // בדיקת תקינות מזהה אפשרות התשובה
    const optionIdValidationResult = validateOptionId(optionId);

    if (optionIdValidationResult.isValid === false)
    {
        response.status(400);
        response.json({
            error: "INVALID_INPUT",
            message: optionIdValidationResult.message
        });
        return;
    }

    // חילוץ המזהים התקינים לאחר הסרת הרווחים
    const trimmedUserId = userIdValidationResult.trimmedUserId;
    const trimmedAssignmentId = assignmentIdValidationResult.trimmedAssignmentId;
    const trimmedOptionId = optionIdValidationResult.trimmedOptionId;

        try
    {
        // הפעלת פונקציית השירות והמתנה לתוצאות המענה
        const attemptResult = await submitUserAttempt(
            trimmedUserId,
            trimmedAssignmentId,
            trimmedOptionId
        );

        // החזרת תוצאות המענה לצד הלקוח
        response.status(200);
        response.json(attemptResult);
    }
    catch (error)
    {
        // אפשרות התשובה אינה קיימת בסיטואציה
        if (error.code === "INVALID_OPTION")
        {
            response.status(400);
            response.json({
                error: "INVALID_OPTION",
                message: "Invalid answer option"
            });
            return;
        }

        // השיוך אינו שייך למשתמש
        if (error.code === "FORBIDDEN")
        {
            response.status(403);
            response.json({
                error: "FORBIDDEN",
                message: "Assignment does not belong to the user"
            });
            return;
        }

        // המשתמש לא נמצא
        if (error.code === "USER_NOT_FOUND")
        {
            response.status(404);
            response.json({
                error: "USER_NOT_FOUND",
                message: "User not found"
            });
            return;
        }

        // השיוך לא נמצא
        if (error.code === "ASSIGNMENT_NOT_FOUND")
        {
            response.status(404);
            response.json({
                error: "ASSIGNMENT_NOT_FOUND",
                message: "Assignment not found"
            });
            return;
        }

        // המשתמש כבר ענה על הסיטואציה המשויכת
        if (error.code === "ALREADY_ANSWERED")
        {
            response.status(409);
            response.json({
                error: "ALREADY_ANSWERED",
                message: "Assignment has already been answered"
            });
            return;
        }

        // טיפול בשגיאה בלתי צפויה
        console.error("Submitting attempt failed:", error);

        response.status(500);
        response.json({
            error: "INTERNAL_ERROR",
            message: "An internal server error occurred"
        });
    }
}