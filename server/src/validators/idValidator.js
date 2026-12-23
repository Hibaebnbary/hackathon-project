// קובץ האחראי על בדיקות תקינות כלליות של מזהים במערכת.
// מאפשר שימוש חוזר בבדיקות התקינות ללא שכפול קוד.

// ========================================
// בדיקת תקינות מזהה
// ========================================

// פונקציה המקבלת מזהה ואת שם השדה לצורך הודעות שגיאה
export function validateId(id, fieldName)
{
    // בדיקה האם המזהה אינו מחרוזת
    if (typeof id !== "string")
    {
        return {
            isValid: false,
            message: fieldName + " must be a string"
        };
    }

    // הסרת רווחים מתחילת המחרוזת ומסופה
    const trimmedId = id.trim();

    // בדיקה האם המזהה ריק לאחר הסרת הרווחים
    if (trimmedId.length === 0)
    {
        return {
            isValid: false,
            message: fieldName + " cannot be empty"
        };
    }

    // החזרת תוצאת הבדיקה והמזהה התקין
    return {
        isValid: true,
        trimmedId: trimmedId
    };
}
// ========================================
// בדיקת תקינות מזהה של מסד הנתונים
// ========================================

// פונקציה הבודקת את תקינותו הכללית של המזהה
// ואת התאמתו לפורמט המזהים של מסד הנתונים.
export function validateObjectId(id, fieldName)
{
    // הפעלת פונקציית בדיקת התקינות הכללית
    const validationResult = validateId(id, fieldName);

    // במקרה של כישלון, החזרת תוצאת השגיאה
    if (validationResult.isValid === false)
    {
        return validationResult;
    }

    // הגדרת ביטוי רגולרי הדורש בדיוק 24 תווים,
    // המורכבים מספרות ומאותיות A-F או a-f.
    const objectIdPattern = /^[a-fA-F0-9]{24}$/;

    // הפונקציה test בודקת התאמה לתבנית
    // ומחזירה ערך בוליאני.
    const isObjectIdValid = objectIdPattern.test(validationResult.trimmedId);

    // בדיקה האם פורמט המזהה אינו תקין
    if (isObjectIdValid === false)
    {
        return {
            isValid: false,
            message: fieldName + " must be a valid ObjectId"
        };
    }

    // החזרת תוצאת הבדיקה לאחר הצלחת כל הבדיקות
    return validationResult;
}