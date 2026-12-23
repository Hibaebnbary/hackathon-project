export function validateUsername(username) {
  const name = username.trim();

  if (!name) {
    return 'יש להזין שם משתמש';
  }

  if (/\s/.test(name)) {
    return 'אין להשתמש ברווחים בשם המשתמש';
  }

  if ([...name].some(
    (char) => /\p{L}/u.test(char) && !/[a-zA-Z]/.test(char)
  )) {
    return 'יש להשתמש באותיות באנגלית בלבד';
  }

  if (!/^[a-zA-Z0-9_]+$/.test(name)) {
    return 'ניתן להשתמש רק באותיות באנגלית, בספרות ובקו תחתון (_)';
  }

  if (name.length < 2) {
    return 'שם המשתמש חייב להכיל לפחות 2 תווים';
  }

  if (name.length > 30) {
    return 'שם המשתמש יכול להכיל עד 30 תווים';
  }

  return '';
}