// קובץ האחראי על בדיקת תקינות נתוני המשתמש.
// מכיל פונקציות משותפות לבדיקת שם המשתמש וקבוצת הגיל.
// מטרתו למנוע שכפול קוד ולרכז את כללי התקינות במקום אחד.

// ========================================
// בדיקת תקינות שם המשתמש
// ========================================

// פונקציה המקבלת שם משתמש ובודקת את תקינותו
export function validateUsername(username)
{
    // בדיקה האם שם המשתמש אינו מחרוזת
    if (typeof username !== "string")
    {
        // החזרת תוצאת בדיקה שלילית וסיבת הכישלון
        return {
            isValid: false,
            message: "Username must be a string"
        };
    }
    // הסרת רווחים מיותרים מתחילת שם המשתמש ומסופו,
    // כדי למנוע מצב שבו רווחים שהוזנו בטעות משפיעים
    // על בדיקת אורך שם המשתמש או על זיהוי המשתמש במערכת.
    const trimmedUsername = username.trim();
    // בדיקה האם אורך שם המשתמש אינו בטווח המותר
    if (trimmedUsername.length < 2 || trimmedUsername.length > 30)
    {
        // החזרת תוצאת בדיקה שלילית וסיבת הכישלון
        return {
            isValid: false,
            message: "Username must be between 2 and 30 characters"
        };
    }

    // הגדרת ביטוי רגולרי לבדיקת התווים המותרים בשם המשתמש,
    // כך שיכיל רק אותיות באנגלית, ספרות וקו תחתון.
    const usernamePattern = /^[a-zA-Z0-9_]+$/;
    // בדיקה האם שם המשתמש מתאים לתבנית התווים המותרים
    // הפונקציה test בודקת התאמה לתבנית ומחזירה ערך בוליאני.
    const isUsernameValid = usernamePattern.test(trimmedUsername);

    // בדיקה האם שם המשתמש מכיל תווים שאינם מותרים
    // בדיקה האם שם המשתמש מכיל תווים שאינם מותרים
    if (!isUsernameValid)
    {
        // החזרת תוצאת בדיקה שלילית וסיבת הכישלון
        return {
            isValid: false,
            message: "Username can only contain English letters, numbers and underscores"
        };
    }

    // ========================================
    // החזרת תוצאה לאחר הצלחת כל בדיקות התקינות
    // ========================================

    // החזרת תוצאת בדיקה חיובית ושם המשתמש לאחר הסרת הרווחים
    return {
        isValid: true,
        trimmedUsername: trimmedUsername
    };
}

// ========================================
// בדיקת תקינות קבוצת הגיל
// ========================================

// פונקציה המקבלת קבוצת גיל ובודקת את תקינותה
export function validateAgeGroup(ageGroup)
{
    // הגדרת מערך המכיל את קבוצות הגיל המותרות במשחק
    const validAgeGroups = ["8-10", "11-13", "14-16"];
    // בדיקה האם קבוצת הגיל שהתקבלה היא אחת מהקבוצות המותרות.
    // הפונקציה includes בודקת אם ערך נמצא במערך ומחזירה ערך בוליאני.
    const isAgeGroupValid = validAgeGroups.includes(ageGroup);
    // בדיקה האם קבוצת הגיל שהתקבלה אינה תקינה
    // בדיקה האם קבוצת הגיל שהתקבלה אינה תקינה
    if (!isAgeGroupValid)
    {
        // החזרת תוצאת בדיקה שלילית וסיבת הכישלון
        return {
            isValid: false,
            message: "Invalid age group"
        };
    }
    // ========================================
    // החזרת תוצאה לאחר הצלחת בדיקת התקינות
    // ========================================

    // החזרת תוצאת בדיקה חיובית
    return {
        isValid: true
    };

}
// ========================================
// בדיקת תקינות מזהה המשתמש
// ========================================

// פונקציה לבדיקת תקינות מזהה המשתמש
export function validateUserId(userId)
{
    // בדיקה האם מזהה המשתמש אינו מחרוזת
    if (typeof userId !== "string")
    {
        return {
            isValid: false,
            message: "User ID must be a string"
        };
    }

    // הסרת רווחים מתחילת המחרוזת ומסופה
    const trimmedUserId = userId.trim();

    // בדיקה האם המזהה ריק לאחר הסרת הרווחים
    if (trimmedUserId.length === 0)
    {
        return {
            isValid: false,
            message: "User ID cannot be empty"
        };
    }

    // החזרת תוצאה המציינת שהמזהה עבר את בדיקות התקינות
    return {
        isValid: true,
        trimmedUserId: trimmedUserId
    };
}
 