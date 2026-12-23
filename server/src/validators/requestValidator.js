// קובץ האחראי על בדיקות תקינות כלליות של בקשות
// המתקבלות מצד הלקוח.

// ========================================
// בדיקת תקינות גוף הבקשה
// ========================================

// פונקציה לבדיקת תקינות גוף הבקשה
export function validateRequestBody(body)
{
    // בדיקה האם גוף הבקשה חסר
    if (body === undefined || body === null)
    {
        return {
            isValid: false,
            message: "Request body is missing"
        };
    }

    // בדיקה האם גוף הבקשה אינו אובייקט
    if (typeof body !== "object")
    {
        return {
            isValid: false,
            message: "Request body must be an object"
        };
    }

    // הפונקציה isArray בודקת האם הערך הוא מערך
    // ומחזירה ערך בוליאני
    if (Array.isArray(body))
    {
        return {
            isValid: false,
            message: "Request body must not be an array"
        };
    }

    // הפונקציה Object.keys מחזירה מערך המכיל
    // את שמות המאפיינים העצמיים הניתנים למנייה באובייקט
    if (Object.keys(body).length === 0)
    {
        return {
            isValid: false,
            message: "Request body cannot be empty"
        };
    }

    // החזרת תוצאה המציינת שהבדיקות עברו בהצלחה
    return {
        isValid: true
    };
}