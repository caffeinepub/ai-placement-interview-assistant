export interface AnswerEvaluation {
  technicalScore: number;
  communicationScore: number;
  feedback: string;
  strengths: string[];
  improvements: string[];
}

const TECHNICAL_KEYWORDS: Record<string, string[]> = {
  dsa: ['complexity', 'algorithm', 'data structure', 'array', 'tree', 'graph', 'hash', 'sort', 'search', 'recursion', 'iteration', 'pointer', 'node', 'stack', 'queue'],
  'web-frontend': ['dom', 'event', 'async', 'promise', 'component', 'state', 'props', 'hook', 'render', 'css', 'html', 'javascript', 'react', 'virtual dom'],
  'web-backend': ['api', 'rest', 'http', 'server', 'database', 'authentication', 'middleware', 'endpoint', 'request', 'response', 'cache', 'session'],
  'ai-ml': ['model', 'training', 'dataset', 'feature', 'neural', 'gradient', 'loss', 'accuracy', 'overfitting', 'regularization', 'classification', 'regression'],
  cloud: ['scalability', 'availability', 'load balancer', 'container', 'microservice', 'serverless', 'cdn', 'region', 'instance', 'storage'],
  cybersecurity: ['encryption', 'authentication', 'vulnerability', 'attack', 'injection', 'xss', 'csrf', 'hash', 'ssl', 'tls', 'firewall'],
  devops: ['pipeline', 'container', 'docker', 'kubernetes', 'ci/cd', 'deployment', 'monitoring', 'infrastructure', 'automation', 'orchestration'],
  databases: ['query', 'index', 'normalization', 'transaction', 'acid', 'join', 'schema', 'primary key', 'foreign key', 'nosql', 'sql'],
  mobile: ['native', 'cross-platform', 'lifecycle', 'state management', 'navigation', 'performance', 'api', 'component', 'render'],
  all: ['implement', 'design', 'approach', 'solution', 'example', 'use case', 'trade-off', 'advantage', 'disadvantage'],
};

const COMMUNICATION_INDICATORS = {
  positive: ['first', 'second', 'third', 'for example', 'such as', 'specifically', 'in other words', 'to summarize', 'therefore', 'because', 'since', 'however', 'additionally', 'furthermore'],
  structure: ['. ', '? ', '! ', '\n'],
  depth: ['because', 'since', 'therefore', 'which means', 'this allows', 'this ensures', 'the reason', 'in practice'],
};

export function evaluateAnswer(
  answer: string,
  domain: string,
  questionType: string
): AnswerEvaluation {
  const lowerAnswer = answer.toLowerCase();
  const wordCount = answer.split(/\s+/).filter(w => w.length > 0).length;
  const sentences = answer.split(/[.!?]+/).filter(s => s.trim().length > 0).length;

  // Technical score
  let technicalScore = 3;
  const domainKeywords = TECHNICAL_KEYWORDS[domain] || TECHNICAL_KEYWORDS['all'];
  const allKeywords = [...domainKeywords, ...TECHNICAL_KEYWORDS['all']];
  const keywordMatches = allKeywords.filter(kw => lowerAnswer.includes(kw)).length;

  technicalScore += Math.min(keywordMatches * 0.8, 4);
  if (wordCount > 50) technicalScore += 1;
  if (wordCount > 100) technicalScore += 1;
  if (wordCount > 200) technicalScore += 0.5;
  technicalScore = Math.min(Math.round(technicalScore), 10);

  // Communication score
  let communicationScore = 3;
  const positiveIndicators = COMMUNICATION_INDICATORS.positive.filter(ind => lowerAnswer.includes(ind)).length;
  const depthIndicators = COMMUNICATION_INDICATORS.depth.filter(ind => lowerAnswer.includes(ind)).length;

  communicationScore += Math.min(positiveIndicators * 0.5, 2);
  communicationScore += Math.min(depthIndicators * 0.7, 2);
  if (sentences >= 3) communicationScore += 1;
  if (sentences >= 5) communicationScore += 1;
  if (wordCount > 30) communicationScore += 1;
  communicationScore = Math.min(Math.round(communicationScore), 10);

  // Generate feedback
  const strengths: string[] = [];
  const improvements: string[] = [];

  if (keywordMatches >= 3) strengths.push('Good use of technical terminology');
  if (wordCount > 80) strengths.push('Detailed and comprehensive response');
  if (depthIndicators >= 2) strengths.push('Clear reasoning and explanation of concepts');
  if (positiveIndicators >= 2) strengths.push('Well-structured answer with logical flow');

  if (keywordMatches < 2) improvements.push('Include more domain-specific technical terms');
  if (wordCount < 40) improvements.push('Provide more detail and elaboration');
  if (depthIndicators < 1) improvements.push('Explain the "why" behind your answers');
  if (sentences < 3) improvements.push('Structure your answer with multiple points');

  const avgScore = (technicalScore + communicationScore) / 2;
  let feedback = '';
  if (avgScore >= 8) feedback = 'Excellent response demonstrating strong understanding.';
  else if (avgScore >= 6) feedback = 'Good answer with solid fundamentals. Some areas could be expanded.';
  else if (avgScore >= 4) feedback = 'Adequate response. Consider adding more depth and technical detail.';
  else feedback = 'The answer needs more development. Focus on core concepts and provide examples.';

  return {
    technicalScore,
    communicationScore,
    feedback,
    strengths: strengths.length > 0 ? strengths : ['Attempted the question'],
    improvements: improvements.length > 0 ? improvements : ['Continue practicing for more depth'],
  };
}
