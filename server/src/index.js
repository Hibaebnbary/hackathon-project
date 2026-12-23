/**
 * קובץ הפעלת השרת הראשי.
 * אחראי על הגדרת השרת, חיבור למסד הנתונים,
 * חיבור הנתיבים והפעלת השרת לקבלת בקשות.
 */

// ========================================
// ייבוא ספריות וקבצים
// ========================================

// ספרייה לניהול החיבור למסד הנתונים
import mongoose from 'mongoose';

// טעינת משתני הסביבה מקובץ .env
import 'dotenv/config';

// ספרייה ליצירת שרת וטיפול בבקשות
import express from 'express';

// ספרייה לניהול הרשאות תקשורת בין מקורות שונים
import cors from 'cors';

// פונקציה לחיבור למסד הנתונים
import connectDB from './db.js';

// ייבוא נתיבי המשתמשים
import userRoutes from './routes/userRoutes.js';

// ייבוא נתיבי הסיטואציות
import scenarioRoutes from './routes/scenarioRoutes.js';

// ייבוא נתיבי המענה על סיטואציות
import attemptRoutes from './routes/attemptRoutes.js';

// ========================================
// יצירת השרת והגדרת הפורט
// ========================================

// יצירת מופע של יישום השרת באמצעות Express
const app = express();

// קביעת הפורט לפי משתני הסביבה.
// אם לא הוגדר פורט, ברירת המחדל היא 3001.
const PORT = process.env.PORT || 3001;

// ========================================
// הגדרת שכבות הביניים
// ========================================

// מתן הרשאות תקשורת בין מקורות שונים
app.use(cors());

// פענוח גוף בקשות בפורמט JSON
// והמרתו לאובייקט שניתן לגשת אליו באמצעות request.body
app.use(express.json());

// ========================================
// חיבור הנתיבים לשרת
// ========================================

// חיבור נתיבי ניהול המשתמשים
app.use('/api/users', userRoutes);

// חיבור נתיבי קבלת הסיטואציות
app.use('/api/scenarios', scenarioRoutes);

// חיבור נתיבי הגשת התשובות
app.use('/api/attempts', attemptRoutes);
// ========================================
// בדיקת תקינות השרת
// ========================================

app.get('/api/health', (request, response) => {

    // הערך 1 מציין שקיים חיבור פעיל למסד הנתונים
    const isDatabaseConnected = mongoose.connection.readyState === 1;

    // קביעת קוד התגובה בהתאם למצב החיבור
    if (isDatabaseConnected) {
        response.status(200);
    } else {
        response.status(503);
    }

    // החזרת מצב השרת והחיבור למסד הנתונים
    response.json({
        ok: isDatabaseConnected,
        message: 'השרת פועל',
        databaseConnected: isDatabaseConnected,
        hasApiKey: Boolean(process.env.LLM_API_KEY)
    });
});

// ========================================
// חיבור למסד הנתונים והפעלת השרת
// ========================================

// המתנה לסיום החיבור למסד הנתונים לפני הפעלת השרת
await connectDB();

// הפעלת השרת והאזנה לבקשות בפורט שהוגדר
app.listen(PORT, () => {

    // הדפסת הודעה לאחר שהשרת התחיל להאזין לבקשות
    console.log(`Server running on http://localhost:${PORT}`);
});