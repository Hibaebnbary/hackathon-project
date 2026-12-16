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