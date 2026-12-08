import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import db from './db.js';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// בדיקת תקינות השרת ומסד הנתונים
app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    message: 'השרת פועל ומוכן לפיתוח!',
    hasApiKey: Boolean(process.env.LLM_API_KEY),
  });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});