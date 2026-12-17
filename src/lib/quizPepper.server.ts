/**
 * Secret mixed into the quiz's security-answer hashes, recovery codes and
 * recovery links. There is deliberately no built-in default: one in the
 * source would let anyone who has read it forge recovery links.
 *
 * Every host running the site must use the same value, or answers and links
 * saved on one won't work on the other.
 */
export function quizPepper(): string {
  const pepper = process.env.QUIZ_SECURITY_PEPPER || process.env.WEBHOOK_SECRET;
  if (!pepper) {
    throw new Error("Set QUIZ_SECURITY_PEPPER (or WEBHOOK_SECRET)");
  }
  return pepper;
}
