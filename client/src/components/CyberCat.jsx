import React from 'react';
import './CyberCat.css';

// דמות החתול המלווה של המשחק (משתנה בהתאם למצב השחקן: רגיל, שמח, טעות, ירידת רמה)
const CyberCat = ({
  mood = 'idle',
  customMessage = '',
  showMessage = true
}) => {
  // בחירת טקסט ברירת מחדל בבועת הדיבור של החתול לפי מצב המשחק
  const getSpeechText = () => {
    if (customMessage) return customMessage;
    switch (mood) {
      case 'happy':
        return 'כל הכבוד! תשובה מעולה! 🎉';
      case 'wrong':
        return 'אופס! שימו לב לפרטים... 😿';
      case 'levelDown':
        return 'לא נורא, לומדים מטעויות! 💪';
      default:
        return 'אני כאן איתך! בוא נבדוק את ההודעה 🔍';
    }
  };

return (
  <div className={`cyber-cat-wrapper mood-${mood}`} dir="rtl">

    {showMessage && (
      <div className="cat-speech-bubble">
        <span>{getSpeechText()}</span>
      </div>
    )}
      {/* ציור SVG וקטורי של החתול המתכנת עם אנימציות */}
      <svg
        className="cyber-cat-svg"
        viewBox="0 0 220 230"
        width="115"
        height="120"
        xmlns="http://w3.org"
      >
        {/* זנב מפוספס שזז מצד לצד */}
        <g className="cat-tail">
          <path
            d="M155 185 C 195 185, 205 145, 190 130 C 180 120, 170 135, 175 150 C 180 165, 165 170, 150 170 Z"
            fill="#94a3b8"
            stroke="#1e293b"
            strokeWidth="3.5"
          />
          <path d="M172 162 L183 168" stroke="#475569" strokeWidth="4" strokeLinecap="round" />
          <path d="M180 145 L193 148" stroke="#475569" strokeWidth="4" strokeLinecap="round" />
        </g>

        {/* גוף וקפוצ'ון כחול */}
        <g className="cat-body">
          <rect
            x="55"
            y="120"
            width="100"
            height="80"
            rx="35"
            fill="#3b6998"
            stroke="#1e293b"
            strokeWidth="3.5"
          />
          {/* סמל קוד </> על החולצה */}
          <text
            x="105"
            y="153"
            textAnchor="middle"
            fill="#ffffff"
            fontSize="16"
            fontWeight="bold"
            fontFamily="monospace"
          >
            {'</>'}
          </text>
        </g>

        {/* ראש החתול, אוזניים, משקפיים והבעות פנים */}
        <g className="cat-head">
          {/* אוזן שמאל */}
          <path d="M52 65 L45 22 L82 45 Z" fill="#94a3b8" stroke="#1e293b" strokeWidth="3.5" strokeLinejoin="round" />
          <path d="M56 58 L52 33 L73 47 Z" fill="#fbcfe8" />

          {/* אוזן ימין */}
          <path d="M158 65 L165 22 L128 45 Z" fill="#94a3b8" stroke="#1e293b" strokeWidth="3.5" strokeLinejoin="round" />
          <path d="M154 58 L158 33 L137 47 Z" fill="#fbcfe8" />

          {/* מבנה הראש */}
          <ellipse cx="105" cy="82" rx="62" ry="50" fill="#94a3b8" stroke="#1e293b" strokeWidth="3.5" />

          {/* כתם לבן באזור הפנים התחתון */}
          <path
            d="M46 92 C 55 75, 85 75, 105 62 C 125 75, 155 75, 164 92 C 160 120, 135 131, 105 131 C 75 131, 50 120, 46 92 Z"
            fill="#ffffff"
          />

          {/* פסים אפורים על המצח והלחיים */}
          <path d="M93 34 L95 48" stroke="#475569" strokeWidth="4" strokeLinecap="round" />
          <path d="M105 33 L105 50" stroke="#475569" strokeWidth="4" strokeLinecap="round" />
          <path d="M117 34 L115 48" stroke="#475569" strokeWidth="4" strokeLinecap="round" />
          <path d="M46 78 L58 80" stroke="#475569" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M164 78 L152 80" stroke="#475569" strokeWidth="3.5" strokeLinecap="round" />

          {/* עיניים (משתנות לפי מצב הרוח) */}
          {mood === 'happy' ? (
            <>
              {/* עיניים שמחות בצורת קשת */}
              <path d="M72 86 Q 82 74 92 86" fill="none" stroke="#1e293b" strokeWidth="3.5" strokeLinecap="round" />
              <path d="M118 86 Q 128 74 138 86" fill="none" stroke="#1e293b" strokeWidth="3.5" strokeLinecap="round" />
            </>
          ) : (
            <g className="cat-eyes">
              {/* עין שמאל */}
              <circle cx="82" cy="84" r="10" fill="#3e2723" />
              <circle cx="79" cy="80" r="3.5" fill="#ffffff" />
              {/* עין ימין */}
              <circle cx="128" cy="84" r="10" fill="#3e2723" />
              <circle cx="125" cy="80" r="3.5" fill="#ffffff" />
            </g>
          )}

          {/* משקפיים שחורים */}
          <rect x="62" y="68" width="38" height="30" rx="8" fill="none" stroke="#1e293b" strokeWidth="4.5" />
          <rect x="110" y="68" width="38" height="30" rx="8" fill="none" stroke="#1e293b" strokeWidth="4.5" />
          <path d="M100 81 L110 81" stroke="#1e293b" strokeWidth="4.5" />

          {/* אף ורוד ופה */}
          <ellipse cx="105" cy="99" rx="5" ry="3.5" fill="#f472b6" stroke="#1e293b" strokeWidth="2" />
          {mood === 'wrong' || mood === 'levelDown' ? (
            /* פה מודאג */
            <path d="M97 111 Q 105 104 113 111" fill="none" stroke="#1e293b" strokeWidth="2.5" strokeLinecap="round" />
          ) : (
            /* פה מחייך של חתול */
            <path
              d="M95 106 Q 100 112 105 105 Q 110 112 115 106"
              fill="none"
              stroke="#1e293b"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          )}

          {/* שפם */}
          <path d="M35 95 L52 97 M35 104 L52 103" stroke="#1e293b" strokeWidth="2" strokeLinecap="round" />
          <path d="M175 95 L158 97 M175 104 L158 103" stroke="#1e293b" strokeWidth="2" strokeLinecap="round" />
        </g>

        {/* כפות רגליים תחתונות */}
        <ellipse cx="62" cy="195" rx="16" ry="20" fill="#ffffff" stroke="#1e293b" strokeWidth="3.5" />
        <circle cx="62" cy="198" r="5" fill="#fbcfe8" />
        <ellipse cx="148" cy="195" rx="16" ry="20" fill="#ffffff" stroke="#1e293b" strokeWidth="3.5" />
        <circle cx="148" cy="198" r="5" fill="#fbcfe8" />

        {/* מחשב נייד אפור עם סמל כף רגל */}
<g className="cat-laptop">
  <rect
    x="64"
    y="162"
    width="82"
    height="50"
    rx="6"
    fill="#C8ADFB"
    stroke="#1e293b"
    strokeWidth="3.5"
  />

<g transform="translate(94 181) scale(0.9)">
  <path
    d="M1 5
       Q0 3 3 5
       L6 7
       Q8 4 11 3
       L9 1
       Q9 -1 12 1
       L15 3
       Q21 3 25 8
       Q26 9 24 11
       Q20 14 15 14
       L11 16
       Q8 17 10 13
       Q7 13 6 11
       L2 13
       Q0 14 1 11
       L3 9
       Z"
    fill="#FFFFFF"
  />

  <path
    d="M19 6 Q17 9 19 12"
    fill="none"
    stroke="#C8ADFB"
    strokeWidth="1.3"
    strokeLinecap="round"
  />

  <circle
    cx="22"
    cy="8.5"
    r="1.2"
    fill="#A17BE8"
  />
</g>
</g>
        {mood === 'loading' && (
  <g className="cat-typing-paws">
    <ellipse
      className="cat-typing-paw first"
      cx="87"
      cy="162"
      rx="8"
      ry="5"
      fill="#ffffff"
      stroke="#1e293b"
      strokeWidth="2.5"
    />

    <ellipse
      className="cat-typing-paw second"
      cx="125"
      cy="162"
      rx="8"
      ry="5"
      fill="#ffffff"
      stroke="#1e293b"
      strokeWidth="2.5"
    />
  </g>
)}
      </svg>
    </div>
  );
};

export default CyberCat;
