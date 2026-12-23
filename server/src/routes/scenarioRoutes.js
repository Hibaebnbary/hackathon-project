// קובץ האחראי על ניתוב בקשות הקשורות לסיטואציות במשחק

// ייבוא ספריית אקספרס
import express from 'express';
// ייבוא הפונקציה האחראית לקבלת הסיטואציה הבאה
import { getNextScenario } from '../controllers/scenarioController.js';

// יצירת אובייקט ניתוב חדש
const router = express.Router();

// הגדרת נתיב לקבלת הסיטואציה הבאה
router.post('/next', getNextScenario);

// ייצוא אובייקט הניתוב לשימוש בשרת הראשי
export default router;