export type KeystrokeRecord = { key: string; expected: string; correct: boolean; timestamp: number; latencyMs: number | null };
export type TypingMetrics = { elapsedSeconds: number; remainingSeconds: number; grossWpm: number; netWpm: number; accuracy: number; correctCharacters: number; errors: number; totalCharacters: number };

export function calculateMetrics(target: string, typed: string, elapsedMs: number, durationSeconds: number): TypingMetrics {
  const elapsedSeconds = Math.max(0, elapsedMs / 1000);
  const minutes = Math.max(elapsedSeconds / 60, 1 / 60);
  let correctCharacters = 0;
  for (let i = 0; i < Math.min(target.length, typed.length); i++) if (typed[i] === target[i]) correctCharacters++;
  const totalCharacters = typed.length;
  const errors = Math.max(0, totalCharacters - correctCharacters);
  const grossWpm = totalCharacters / 5 / minutes;
  const netWpm = Math.max(0, correctCharacters / 5 / minutes - errors / minutes);
  return { elapsedSeconds, remainingSeconds: Math.max(0, durationSeconds - elapsedSeconds), grossWpm, netWpm,
    accuracy: totalCharacters ? correctCharacters / totalCharacters * 100 : 100, correctCharacters, errors, totalCharacters };
}
export function getFinger(key: string): string {
  const map: Record<string,string> = {
    Q:"left-pinky",A:"left-pinky",Z:"left-pinky", W:"left-ring",S:"left-ring",X:"left-ring",
    E:"left-middle",D:"left-middle",C:"left-middle", R:"left-index",F:"left-index",V:"left-index",T:"left-index",G:"left-index",B:"left-index",
    Y:"right-index",H:"right-index",N:"right-index",U:"right-index",J:"right-index",M:"right-index",
    I:"right-middle",K:"right-middle",O:"right-ring",L:"right-ring",P:"right-pinky",";":"right-pinky"
  };
  return map[key.toUpperCase()] ?? "thumb";
}
