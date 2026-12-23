// קובץ האחראי על ניתוב בקשות הקשורות למענה על סיטואציות

// ייבוא ספריית אקספרס
import express from 'express';
// ייבוא הפונקציה האחראית לטיפול בתשובת המשתמש
import { submitAttempt } from '../controllers/attemptController.js';

// יצירת אובייקט ניתוב חדש
const router = express.Router();
// הגדרת נתיב להגשת תשובה לסיטואציה
router.post('/', submitAttempt);

// ייצוא אובייקט הניתוב לשימוש בשרת הראשי
export default router;