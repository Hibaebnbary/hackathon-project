// קובץ האחראי על ניתוב בקשות הקשורות למשתמש

import express from 'express';// ייבוא ספריית אקספרס

// ייבוא פונקציות הטיפול בבקשות מתוך בקר המשתמש
import { register, login, getProgress } 
from '../controllers/userController.js';

const router = express.Router();// יצירת אובייקט ניתוב חדש

router.post('/register', register);// הגדרת נתיב להרשמת משתמש חדש
router.post('/login', login);// הגדרת נתיב להתחברות משתמש קיים
router.get('/:id/progress', getProgress);// הגדרת נתיב לשליפת התקדמות המשתמש לפי המזהה שלו

export default router;// ייצוא אובייקט הניתוב לשימוש בשרת הראשי
