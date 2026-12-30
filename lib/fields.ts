// Questions shared by the registration form and the Settings page.
// [name, label, type or list of choices, optional?]
export type Input = [key: string, label: string, type?: string | string[][], optional?: boolean];
export const gender: Input = ['gender', 'Gender', [['female', 'Female'], ['male', 'Male']]];
export const health: Input = ['health', 'Illnesses, allergies or injuries (leave empty if none)', 'textarea', true];
export const contact: Input[] = [['phone', 'Phone number', 'tel'], ['birthDate', 'Date of birth', 'date']];
export const clubKind: Input = ['kind', 'Type of place', [['gym', 'Gym'], ['pool', 'Swimming pool'], ['other', 'Other sports club']]];
export const athleteFields: Input[] = [gender, ['heightCm', 'Height (cm)', 'number'], ['weightKg', 'Weight (kg)', 'number'],
  ['level', 'Your level', [['beginner', 'Beginner'], ['intermediate', 'Intermediate'], ['advanced', 'Advanced']]],
  ['goal', 'Your sport goal (for example: lose weight, learn to swim)'], health,
  ['emergencyName', 'Emergency contact: name'], ['emergencyPhone', 'Emergency contact: phone', 'tel']];
export const coachFields: Input[] = [gender, ['speciality', 'Speciality'], ['qualification', 'Qualification or diploma'], ['experienceYears', 'Years of experience', 'number'], health];
