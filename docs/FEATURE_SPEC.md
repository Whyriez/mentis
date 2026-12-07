# Feature Specification

## 1. Dashboard
Displays:
- Today's goal
- Study streak
- The header and dashboard use the same streak, calculated from saved, completed quiz and practice attempts, including guided arithmetic and Kraepelin. A day follows Asia/Makassar (WITA). Multiple completed attempts on one day count once. The streak stays active through the day after the latest completion.
- Progress
- Continue learning
- Recent quiz

## 2. Learn
- Module list
- Lessons
- Examples
- Quick tricks
- Summary
- End-of-lesson quiz

## 3. Practice
User selects:
- Module
- Difficulty
- Question count
- Seconds per question

## 4. Quiz
Requirements:
- Timer
- Auto next
- Keyboard shortcuts
- Pause (optional)
- Final result

## 5. Result
Show:
- Accuracy
- Avg response time
- Wrong answers
- Explanation
- Review recommendation

## 6. Analytics
- Accuracy chart
- Time chart
- Weak topics
- Strong topics
- Readiness score

## 7. Roadmap
Generated from:
- Initial assessment
- Weak topics
- Daily goal
- Target months

## 8. Review Queue
Wrong answers are scheduled for spaced repetition.

## 9. Basic Arithmetic Mastery & Progressive Drills
- Progressive Tiers:
  - Multiplication: 1–10 Fundamental (Random), 1–20 (Double-digit/teens), 1–30 (Intermediate), 1–100 (Advanced mental math: near base 100, squaring ending in 5, sandwich 11)
  - Subtraction: 1–20 (Bridging 10 reflex), 1–50 (Tens compensation -9, -19, -29), 1–100 (Base 100 complement & distance method), 1–1000 (3-digit mental subtraction)
  - Division: 1–10 (Inverse table recall), 1–20 (Teens & tens), 1–50 (÷5 & ÷25 speed shortcuts), 1–100 (Factoring & halving)
  - Addition: 1–20 (Bridging 10/20), 1–50 (Compensation), 1–100 (Left-to-right tens), 1–1000 (3-digit mental)
- The arithmetic route opens directly to practice setup. Its defaults are 20 questions, direct numeric entry, and untimed practice. Lessons and formula references load when opened.
- Session lengths: 5, 10, 15, 20, 30, 50, 75, or 100 questions. Choose direct numeric entry or multiple choice, and 5, 10, or 15 seconds per question or untimed practice.
- Regular multiplication excludes factors 0, 1, and multiples of 10. At the foundation tier, all 36 distinct facts from 2 to 9 appear before the pool is reshuffled. Swapped operands count as the same fact.
- Dedicated modes cover remainders (including zero for exact division) and multiplication by zero. Mixed mode alternates among all six operations in shuffled groups.
- The session shows one question at a time on a calculation board with progress, keyboard controls, and pause. Untimed sessions measure response time at submission without a recurring countdown. The results summarize accuracy and speed and open with the missed answers for review.
- Questions and detailed explanations are generated on the device. Starting needs no attempt request. A single authenticated summary is stored after completion, with retry available if saving fails. Detailed generated answers are reviewed in the session because they have no persisted question IDs.
- Procedural distractors generation and step-by-step mental shortcut explanations
- Hitung Cepat is available from arithmetic practice and the lessons menu at `/arithmetic/hitung-cepat`. It covers 2-digit and 3-digit multiplication, division by 5 and by factors, all four fraction operations, decimal multiplication, and addition by rounding and adjusting.
- Each technique introduces prerequisites and reveals one worked calculation step at a time. Learners then solve five untimed questions with immediate explanations and an end-of-round score. An immediate replay draws five questions outside the preceding round.
- Decimal answers accept a comma or point without grouping separators. Fraction answers use `a/b` and accept equivalent fractions or an exact whole-number result. Guided practice runs in the browser. A signed-in learner's completed round summary is saved to the account, counts toward the streak, and can be retried if saving fails.

## 10. Bilingual Support (ID / EN)
- Real-time language switcher (`ID` / `EN`) accessible globally in Header and inside arithmetic/quiz views
- LocalStorage persistence (`mentis_lang_pref`)
- Complete bilingual UI copy, questions, options, keyboard shortcut tips, and worked mental explanations

## 11. Shared interface

Mentis uses the arithmetic workspace palette across the learner area, account forms, landing page, and administration tools. Cream and forest-green surfaces, a dark calculation board, serif page titles, and subtle dividers carry across light and dark themes. Controls, forms, tables, and feedback colors use the shared theme tokens.

- Learner interface labels, account forms, loading indicators, and built-in progress labels follow the selected language. Lesson and question content supplied by an author keeps its original language.

The mobile learner navigation provides direct access to the dashboard, learning catalog, arithmetic, and analytics. Kraepelin, quiz, roadmap, and account settings are available from the More menu. The shared loading indicator respects the device's reduced-motion preference.
