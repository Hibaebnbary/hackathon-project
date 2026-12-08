import { useEffect, useState } from 'react';

function App() {
  const [serverStatus, setServerStatus] = useState('בודק חיבור לשרת...');

  useEffect(() => {
    fetch('/api/health')
      .then((res) => res.json())
      .then((data) => {
        if (data.ok) {
          setServerStatus('מחובר בהצלחה לשרת ולמסד הנתונים ✓');
        }
      })
      .catch(() => setServerStatus('שגיאה בחיבור לשרת ✗'));
  }, []);

  return (
    <main className="container">
      <h1>משחק להעלאת מוגנות ברשת</h1>
      <p className="subtitle">{serverStatus}</p>
      <p>התשתית מוכנה! פתחו branch חדש והתחילו לבנות את מסכי המשחק.</p>
    </main>
  );
}

export default App;