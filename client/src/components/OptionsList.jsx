import React from 'react';

// רכיב המציג את 3 אפשרויות התגובה ומנהל את מצבי הבחירה והצבעים לאחר מענה
const OptionsList = ({ 
  options, 
  selectedOptionId, 
  correctOptionIds, 
  isAnswered, 
  isLoading, 
  onSelectOption 
}) => {
  // קביעת העיצוב (class) של כל כפתור לפני ואחרי שליחת התשובה
  const getButtonClass = (optionId) => {
    let baseClass = 'option-btn';
    
    // מצב לפני שהמשתמש ענה
    if (!isAnswered) {
      return selectedOptionId === optionId ? `${baseClass} selected` : baseClass;
    }
    
    // בדיקה אם האפשרות נכונה (אם המערך ריק סימן שהבחירה של המשתמש הייתה נכונה לפי חוזה ה-API)
    const isCorrect = correctOptionIds.includes(optionId) || (selectedOptionId === optionId && correctOptionIds.length === 0);
    
    if (isCorrect) return `${baseClass} correct`;
    if (selectedOptionId === optionId && !isCorrect) return `${baseClass} wrong`;
    return `${baseClass} disabled`;
  };

  return (
    <div className="options-list">
      {options.map((option) => (
        <button
          key={option.id}
          className={getButtonClass(option.id)}
          onClick={() => onSelectOption(option.id)}
          // נעילת הכפתורים בזמן טעינה או לאחר שכבר נבחרה תשובה למניעת לחיצות כפולות
          disabled={isAnswered || isLoading}
        >
          {option.text}
        </button>
      ))}
    </div>
  );
};

export default OptionsList;
