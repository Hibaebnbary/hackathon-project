// טוען את המשתנים מהקובץ server/.env אל process.env (אם הקובץ קיים).
// חייב להיות ה-import הראשון ב-index.js.
// שימו לב: אחרי שינוי ב-.env צריך להפעיל מחדש את השרת (Ctrl+C ואז npm run dev).
import { existsSync } from 'node:fs';
import path from 'node:path';

const envPath = path.join(import.meta.dirname, '..', '.env');

if (existsSync(envPath)) {
  process.loadEnvFile(envPath);
} else {
  console.warn('No .env file found - copy .env.example to .env (see README)');
}
