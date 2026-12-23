const VALID_AGE_GROUPS = ['8-10', '11-13', '14-16'];


const VALID_CATEGORIES = [
  'phishing',
  'impersonation',
  'privacy',
  'passwords',
  'permissions',
  'scams',
  'socialEngineering',
  'cyberbullying',
  'unsafeWebsites',
  'imageSharing',
  'unsafeContent',
];


export function validateScenario(scenario, expected = {}) {
  const errors = [];


  // Check that the response is an object
  if (!scenario || typeof scenario !== 'object' || Array.isArray(scenario)) {
    return {
      valid: false,
      errors: ['Scenario must be an object'],
    };
  }


  // Check age group
  if (!VALID_AGE_GROUPS.includes(scenario.ageGroup)) {
    errors.push('Invalid or missing ageGroup');
  } else if (
    expected.ageGroup &&
    scenario.ageGroup !== expected.ageGroup
  ) {
    errors.push('Returned ageGroup does not match requested ageGroup');
  }


  // Check difficulty level
  if (![1, 2, 3].includes(scenario.level)) {
    errors.push('Invalid or missing level');
  } else if (
    expected.level !== undefined &&
    scenario.level !== expected.level
  ) {
    errors.push('Returned level does not match requested level');
  }


  // Check category
  if (!VALID_CATEGORIES.includes(scenario.category)) {
    errors.push('Invalid or missing category');
  }


  // Check summary
  if (
    typeof scenario.summary !== 'string' ||
    scenario.summary.trim().length === 0
  ) {
    errors.push('Missing or invalid summary');
  }


  // Check conversation content
  if (
    !scenario.content ||
    typeof scenario.content !== 'object' ||
    typeof scenario.content.sender !== 'string' ||
    scenario.content.sender.trim().length === 0 ||
    typeof scenario.content.message !== 'string' ||
    scenario.content.message.trim().length === 0
  ) {
    errors.push('Invalid or missing conversation content');
  }


  // Check that there are exactly 3 options
  if (!Array.isArray(scenario.options) || scenario.options.length !== 3) {
    errors.push('Scenario must have exactly 3 options');
  } else {
    // Check every option
    const validOptions = scenario.options.every(option =>
      option &&
      typeof option.id === 'string' &&
      option.id.trim().length > 0 &&
      typeof option.text === 'string' &&
      option.text.trim().length > 0 &&
      typeof option.isCorrect === 'boolean' &&
      typeof option.feedback === 'string' &&
      option.feedback.trim().length > 0
    );


    if (!validOptions) {
      errors.push('One or more options have missing or invalid fields');
    }


    // Check that option IDs are unique
    const optionIds = scenario.options.map(option =>
      typeof option?.id === 'string' ? option.id.trim() : option?.id
    );


    if (new Set(optionIds).size !== 3) {
      errors.push('Option IDs must be unique');
    }


    // Check that there is at least one correct and one incorrect answer
    const hasCorrect = scenario.options.some(option => option?.isCorrect === true);
    const hasWrong = scenario.options.some(option => option?.isCorrect === false);


    if (!hasCorrect || !hasWrong) {
      errors.push('Options must include at least one correct and one incorrect answer');
    }
  }


  return {
    valid: errors.length === 0,
    errors,
  };
}