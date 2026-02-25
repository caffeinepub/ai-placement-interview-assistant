export interface CodingEvaluation {
  correctness: number;
  optimization: number;
  edgeCases: number;
  readability: number;
  explanation: number;
  overall: number;
  feedback: string[];
}

const COMPLEXITY_KEYWORDS = ['o(n)', 'o(log n)', 'o(n log n)', 'o(1)', 'time complexity', 'space complexity', 'constant', 'linear', 'logarithmic'];
const EDGE_CASE_KEYWORDS = ['null', 'empty', 'edge', 'boundary', 'zero', 'negative', 'overflow', 'undefined', 'none', 'base case', 'single element'];
const EXPLANATION_KEYWORDS = ['because', 'since', 'therefore', 'approach', 'algorithm', 'iterate', 'traverse', 'store', 'track', 'use', 'check'];
const CODE_STRUCTURE_KEYWORDS = ['function', 'def ', 'return', 'for ', 'while ', 'if ', 'else', 'class ', 'const ', 'let ', 'var '];

export function evaluateCodingSubmission(code: string, explanation: string): CodingEvaluation {
  const combined = (code + ' ' + explanation).toLowerCase();
  const feedback: string[] = [];

  // Correctness: Check if code has basic structure
  let correctness = 5;
  const hasCodeStructure = CODE_STRUCTURE_KEYWORDS.some(kw => combined.includes(kw));
  if (hasCodeStructure) correctness += 2;
  if (code.length > 50) correctness += 1;
  if (code.includes('return')) correctness += 1;
  if (code.length > 200) correctness += 1;
  correctness = Math.min(correctness, 10);

  if (correctness < 7) {
    feedback.push('Consider providing a more complete implementation with proper return statements.');
  }

  // Optimization: Check for complexity mentions
  let optimization = 4;
  const mentionsComplexity = COMPLEXITY_KEYWORDS.some(kw => combined.includes(kw));
  if (mentionsComplexity) optimization += 3;
  if (combined.includes('hash') || combined.includes('map') || combined.includes('set')) optimization += 2;
  if (combined.includes('two pointer') || combined.includes('sliding window') || combined.includes('binary search')) optimization += 1;
  optimization = Math.min(optimization, 10);

  if (!mentionsComplexity) {
    feedback.push('Mention the time and space complexity of your solution.');
  }

  // Edge cases
  let edgeCases = 3;
  const mentionsEdgeCases = EDGE_CASE_KEYWORDS.filter(kw => combined.includes(kw)).length;
  edgeCases += Math.min(mentionsEdgeCases * 1.5, 6);
  edgeCases = Math.min(Math.round(edgeCases), 10);

  if (edgeCases < 6) {
    feedback.push('Consider discussing edge cases such as empty inputs, null values, or boundary conditions.');
  }

  // Readability: Code structure and length
  let readability = 5;
  const lines = code.split('\n').filter(l => l.trim().length > 0);
  if (lines.length > 3) readability += 1;
  if (code.includes('//') || code.includes('#') || code.includes('/*')) readability += 2;
  if (lines.length > 0 && lines.some(l => l.startsWith('  ') || l.startsWith('\t'))) readability += 1;
  const hasDescriptiveNames = /[a-z][A-Z]/.test(code) || /[a-z]_[a-z]/.test(code);
  if (hasDescriptiveNames) readability += 1;
  readability = Math.min(readability, 10);

  if (readability < 7) {
    feedback.push('Add comments to explain your logic and use descriptive variable names.');
  }

  // Explanation quality
  let explanation_score = 3;
  const explanationWords = explanation.split(' ').filter(w => w.length > 0).length;
  if (explanationWords > 20) explanation_score += 2;
  if (explanationWords > 50) explanation_score += 2;
  const mentionsApproach = EXPLANATION_KEYWORDS.filter(kw => explanation.toLowerCase().includes(kw)).length;
  explanation_score += Math.min(mentionsApproach, 3);
  explanation_score = Math.min(explanation_score, 10);

  if (explanation_score < 6) {
    feedback.push('Provide a clearer explanation of your approach and reasoning.');
  }

  const overall = Math.round((correctness + optimization + edgeCases + readability + explanation_score) / 5);

  if (feedback.length === 0) {
    feedback.push('Good solution! Well-structured with clear explanation.');
  }

  return {
    correctness,
    optimization,
    edgeCases,
    readability,
    explanation: explanation_score,
    overall,
    feedback,
  };
}
