export function evaluate(userAnswer: string, expectedAnswer: string): boolean {
  return userAnswer.trim().toLowerCase() === expectedAnswer.trim().toLowerCase();
}
