// קובץ האחראי על בדיקות תקינות של נתוני המענה לסיטואציות.
// הקובץ בודק את תקינות מזהה השיוך של הסיטואציה למשתמש
// ואת תקינות מזהה אפשרות התשובה שנבחרה.

// ייבוא פונקציות לבדיקת תקינות מזהים כלליים ומזהים של מסד הנתונים
import { validateId, validateObjectId } from './idValidator.js';

// ========================================
// בדיקת תקינות מזהה השיוך
// ========================================

// פונקציה לבדיקת תקינות מזהה השיוך
export function validateAssignmentId(assignmentId)
{
    // הפעלת פונקציית בדיקת תקינות מזהה של מסד הנתונים
    const validationResult = validateObjectId(assignmentId, "Assignment ID");

    // במקרה של כישלון, החזרת תוצאת השגיאה
    if (validationResult.isValid === false)
    {
        return validationResult;
    }

    // החזרת מזהה השיוך התקין
    return {
        isValid: true,
        trimmedAssignmentId: validationResult.trimmedId
    };
}

// ========================================
// בדיקת תקינות מזהה אפשרות התשובה
// ========================================

// פונקציה לבדיקת תקינות מזהה אפשרות התשובה
export function validateOptionId(optionId)
{
    // הפעלת פונקציית בדיקת התקינות הכללית
    const validationResult = validateId(optionId, "Option ID");

    // במקרה של כישלון, החזרת תוצאת השגיאה
    if (validationResult.isValid === false)
    {
        return validationResult;
    }

    // החזרת מזהה אפשרות התשובה התקין
    return {
        isValid: true,
        trimmedOptionId: validationResult.trimmedId
    };
}