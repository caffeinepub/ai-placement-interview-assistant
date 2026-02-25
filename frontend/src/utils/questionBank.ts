export interface Question {
  id: string;
  text: string;
  difficulty: 'easy' | 'medium' | 'hard';
  domain: string;
  mode: string;
  type: 'conceptual' | 'practical' | 'scenario' | 'coding' | 'behavioral';
  followUp?: string;
  codingProblem?: CodingProblem;
}

export interface CodingProblem {
  statement: string;
  examples: { input: string; output: string; explanation?: string }[];
  constraints: string[];
  timeComplexity: string;
  spaceComplexity: string;
}

const DSA_QUESTIONS: Question[] = [
  {
    id: 'dsa-e1', text: 'What is the difference between an array and a linked list? When would you prefer one over the other?',
    difficulty: 'easy', domain: 'dsa', mode: 'technical', type: 'conceptual',
    followUp: 'Can you describe a real-world scenario where a linked list would be more efficient than an array?',
  },
  {
    id: 'dsa-e2', text: 'Explain the concept of Big O notation. What does O(n log n) mean?',
    difficulty: 'easy', domain: 'dsa', mode: 'technical', type: 'conceptual',
    followUp: 'How would you determine the time complexity of a nested loop?',
  },
  {
    id: 'dsa-e3', text: 'What is a stack and a queue? Give a real-world example of each.',
    difficulty: 'easy', domain: 'dsa', mode: 'technical', type: 'conceptual',
  },
  {
    id: 'dsa-m1', text: 'Explain binary search. What are its prerequisites and what is its time complexity?',
    difficulty: 'medium', domain: 'dsa', mode: 'technical', type: 'conceptual',
    followUp: 'How would you modify binary search to find the first occurrence of a duplicate element?',
  },
  {
    id: 'dsa-m2', text: 'What is a hash table? How does it handle collisions?',
    difficulty: 'medium', domain: 'dsa', mode: 'technical', type: 'conceptual',
    followUp: 'Compare open addressing vs. chaining for collision resolution.',
  },
  {
    id: 'dsa-m3', text: 'Explain depth-first search (DFS) and breadth-first search (BFS). When would you use each?',
    difficulty: 'medium', domain: 'dsa', mode: 'technical', type: 'conceptual',
  },
  {
    id: 'dsa-h1', text: 'Explain dynamic programming. What are the key characteristics of a problem that can be solved with DP?',
    difficulty: 'hard', domain: 'dsa', mode: 'technical', type: 'conceptual',
    followUp: 'What is the difference between memoization and tabulation?',
  },
  {
    id: 'dsa-h2', text: 'Describe the concept of a balanced binary search tree. How does an AVL tree maintain balance?',
    difficulty: 'hard', domain: 'dsa', mode: 'technical', type: 'conceptual',
  },
  {
    id: 'dsa-h3', text: 'Explain Dijkstra\'s algorithm. What are its limitations and when would you use Bellman-Ford instead?',
    difficulty: 'hard', domain: 'dsa', mode: 'technical', type: 'conceptual',
  },
];

const DSA_CODING: Question[] = [
  {
    id: 'dsa-code-e1', text: 'Two Sum Problem',
    difficulty: 'easy', domain: 'dsa', mode: 'coding', type: 'coding',
    codingProblem: {
      statement: 'Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target. You may assume that each input would have exactly one solution, and you may not use the same element twice.',
      examples: [
        { input: 'nums = [2,7,11,15], target = 9', output: '[0,1]', explanation: 'nums[0] + nums[1] = 2 + 7 = 9' },
        { input: 'nums = [3,2,4], target = 6', output: '[1,2]' },
      ],
      constraints: ['2 <= nums.length <= 10^4', '-10^9 <= nums[i] <= 10^9', 'Only one valid answer exists'],
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(n)',
    },
  },
  {
    id: 'dsa-code-m1', text: 'Longest Substring Without Repeating Characters',
    difficulty: 'medium', domain: 'dsa', mode: 'coding', type: 'coding',
    codingProblem: {
      statement: 'Given a string s, find the length of the longest substring without repeating characters.',
      examples: [
        { input: 's = "abcabcbb"', output: '3', explanation: 'The answer is "abc", with the length of 3.' },
        { input: 's = "bbbbb"', output: '1', explanation: 'The answer is "b", with the length of 1.' },
      ],
      constraints: ['0 <= s.length <= 5 * 10^4', 's consists of English letters, digits, symbols and spaces'],
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(min(m, n)) where m is the charset size',
    },
  },
  {
    id: 'dsa-code-h1', text: 'Merge K Sorted Lists',
    difficulty: 'hard', domain: 'dsa', mode: 'coding', type: 'coding',
    codingProblem: {
      statement: 'You are given an array of k linked-lists lists, each linked-list is sorted in ascending order. Merge all the linked-lists into one sorted linked-list and return it.',
      examples: [
        { input: 'lists = [[1,4,5],[1,3,4],[2,6]]', output: '[1,1,2,3,4,4,5,6]' },
        { input: 'lists = []', output: '[]' },
      ],
      constraints: ['k == lists.length', '0 <= k <= 10^4', '0 <= lists[i].length <= 500', '-10^4 <= lists[i][j] <= 10^4'],
      timeComplexity: 'O(N log k) where N is total nodes',
      spaceComplexity: 'O(k)',
    },
  },
];

const WEB_QUESTIONS: Question[] = [
  {
    id: 'web-e1', text: 'What is the difference between `==` and `===` in JavaScript?',
    difficulty: 'easy', domain: 'web-frontend', mode: 'technical', type: 'conceptual',
    followUp: 'Can you give an example where using `==` could lead to unexpected behavior?',
  },
  {
    id: 'web-e2', text: 'Explain the CSS box model. What is the difference between `content-box` and `border-box`?',
    difficulty: 'easy', domain: 'web-frontend', mode: 'technical', type: 'conceptual',
  },
  {
    id: 'web-m1', text: 'What is the event loop in JavaScript? How does it handle asynchronous operations?',
    difficulty: 'medium', domain: 'web-frontend', mode: 'technical', type: 'conceptual',
    followUp: 'What is the difference between microtasks and macrotasks?',
  },
  {
    id: 'web-m2', text: 'Explain React\'s virtual DOM. How does reconciliation work?',
    difficulty: 'medium', domain: 'web-frontend', mode: 'technical', type: 'conceptual',
  },
  {
    id: 'web-h1', text: 'Describe the critical rendering path in a browser. How would you optimize it?',
    difficulty: 'hard', domain: 'web-frontend', mode: 'technical', type: 'conceptual',
  },
  {
    id: 'web-be-e1', text: 'What is REST? What are the key principles of a RESTful API?',
    difficulty: 'easy', domain: 'web-backend', mode: 'technical', type: 'conceptual',
  },
  {
    id: 'web-be-m1', text: 'Explain the difference between authentication and authorization. How would you implement JWT-based auth?',
    difficulty: 'medium', domain: 'web-backend', mode: 'technical', type: 'conceptual',
  },
  {
    id: 'web-be-h1', text: 'How would you design a rate limiting system for a high-traffic API?',
    difficulty: 'hard', domain: 'web-backend', mode: 'technical', type: 'scenario',
  },
];

const AI_ML_QUESTIONS: Question[] = [
  {
    id: 'aiml-e1', text: 'What is the difference between supervised and unsupervised learning? Give an example of each.',
    difficulty: 'easy', domain: 'ai-ml', mode: 'technical', type: 'conceptual',
  },
  {
    id: 'aiml-m1', text: 'Explain overfitting and underfitting. How do you detect and prevent them?',
    difficulty: 'medium', domain: 'ai-ml', mode: 'technical', type: 'conceptual',
    followUp: 'What is regularization and how does L1 differ from L2?',
  },
  {
    id: 'aiml-m2', text: 'What is gradient descent? Explain the difference between batch, stochastic, and mini-batch gradient descent.',
    difficulty: 'medium', domain: 'ai-ml', mode: 'technical', type: 'conceptual',
  },
  {
    id: 'aiml-h1', text: 'Explain the transformer architecture. What is the role of self-attention?',
    difficulty: 'hard', domain: 'ai-ml', mode: 'technical', type: 'conceptual',
  },
  {
    id: 'aiml-h2', text: 'How would you handle class imbalance in a binary classification problem?',
    difficulty: 'hard', domain: 'ai-ml', mode: 'technical', type: 'practical',
  },
];

const CLOUD_QUESTIONS: Question[] = [
  {
    id: 'cloud-e1', text: 'What is the difference between IaaS, PaaS, and SaaS? Give examples of each.',
    difficulty: 'easy', domain: 'cloud', mode: 'technical', type: 'conceptual',
  },
  {
    id: 'cloud-m1', text: 'Explain the concept of auto-scaling. What are horizontal vs. vertical scaling?',
    difficulty: 'medium', domain: 'cloud', mode: 'technical', type: 'conceptual',
  },
  {
    id: 'cloud-h1', text: 'How would you design a highly available, fault-tolerant architecture on AWS/GCP/Azure?',
    difficulty: 'hard', domain: 'cloud', mode: 'technical', type: 'scenario',
  },
];

const SECURITY_QUESTIONS: Question[] = [
  {
    id: 'sec-e1', text: 'What is SQL injection? How do you prevent it?',
    difficulty: 'easy', domain: 'cybersecurity', mode: 'technical', type: 'conceptual',
  },
  {
    id: 'sec-m1', text: 'Explain the OWASP Top 10. Which vulnerabilities do you consider most critical and why?',
    difficulty: 'medium', domain: 'cybersecurity', mode: 'technical', type: 'conceptual',
  },
  {
    id: 'sec-h1', text: 'How would you design a secure authentication system? What measures would you take against common attacks?',
    difficulty: 'hard', domain: 'cybersecurity', mode: 'technical', type: 'scenario',
  },
];

const DEVOPS_QUESTIONS: Question[] = [
  {
    id: 'devops-e1', text: 'What is CI/CD? Explain the difference between continuous integration, delivery, and deployment.',
    difficulty: 'easy', domain: 'devops', mode: 'technical', type: 'conceptual',
  },
  {
    id: 'devops-m1', text: 'What is Docker? How does containerization differ from virtualization?',
    difficulty: 'medium', domain: 'devops', mode: 'technical', type: 'conceptual',
  },
  {
    id: 'devops-h1', text: 'Explain Kubernetes architecture. How does it handle service discovery and load balancing?',
    difficulty: 'hard', domain: 'devops', mode: 'technical', type: 'conceptual',
  },
];

const DB_QUESTIONS: Question[] = [
  {
    id: 'db-e1', text: 'What is the difference between SQL and NoSQL databases? When would you choose one over the other?',
    difficulty: 'easy', domain: 'databases', mode: 'technical', type: 'conceptual',
  },
  {
    id: 'db-m1', text: 'Explain database normalization. What are the first three normal forms?',
    difficulty: 'medium', domain: 'databases', mode: 'technical', type: 'conceptual',
  },
  {
    id: 'db-h1', text: 'How would you design a database schema for a social media platform with millions of users?',
    difficulty: 'hard', domain: 'databases', mode: 'technical', type: 'scenario',
  },
];

const MOBILE_QUESTIONS: Question[] = [
  {
    id: 'mob-e1', text: 'What is the difference between native, hybrid, and cross-platform mobile development?',
    difficulty: 'easy', domain: 'mobile', mode: 'technical', type: 'conceptual',
  },
  {
    id: 'mob-m1', text: 'Explain the React Native bridge. How does it communicate between JavaScript and native code?',
    difficulty: 'medium', domain: 'mobile', mode: 'technical', type: 'conceptual',
  },
  {
    id: 'mob-h1', text: 'How would you optimize the performance of a React Native app that is experiencing jank?',
    difficulty: 'hard', domain: 'mobile', mode: 'technical', type: 'practical',
  },
];

const BEHAVIORAL_QUESTIONS: Question[] = [
  {
    id: 'beh-1', text: 'Tell me about a time you faced a significant technical challenge. How did you approach and resolve it?',
    difficulty: 'easy', domain: 'all', mode: 'behavioral', type: 'behavioral',
  },
  {
    id: 'beh-2', text: 'Describe a situation where you had to work with a difficult team member. How did you handle it?',
    difficulty: 'easy', domain: 'all', mode: 'behavioral', type: 'behavioral',
  },
  {
    id: 'beh-3', text: 'Tell me about a project you are most proud of. What was your contribution and what did you learn?',
    difficulty: 'medium', domain: 'all', mode: 'behavioral', type: 'behavioral',
  },
  {
    id: 'beh-4', text: 'Describe a time when you had to make a decision with incomplete information. What was your process?',
    difficulty: 'medium', domain: 'all', mode: 'behavioral', type: 'behavioral',
  },
  {
    id: 'beh-5', text: 'Tell me about a time you failed. What did you learn from it?',
    difficulty: 'medium', domain: 'all', mode: 'behavioral', type: 'behavioral',
  },
  {
    id: 'beh-6', text: 'How do you prioritize tasks when you have multiple deadlines competing for your attention?',
    difficulty: 'hard', domain: 'all', mode: 'behavioral', type: 'behavioral',
  },
  {
    id: 'beh-7', text: 'Describe a time you had to influence a decision without having direct authority.',
    difficulty: 'hard', domain: 'all', mode: 'behavioral', type: 'behavioral',
  },
  {
    id: 'beh-8', text: 'Tell me about a time you had to learn a new technology quickly. How did you approach it?',
    difficulty: 'easy', domain: 'all', mode: 'behavioral', type: 'behavioral',
  },
];

const RESUME_QUESTIONS: Question[] = [
  {
    id: 'res-1', text: 'Walk me through your most significant project. What was your role and what technical decisions did you make?',
    difficulty: 'easy', domain: 'all', mode: 'resume', type: 'practical',
  },
  {
    id: 'res-2', text: 'You mentioned experience with [a technology from your resume]. Can you describe a challenging problem you solved using it?',
    difficulty: 'medium', domain: 'all', mode: 'resume', type: 'practical',
  },
  {
    id: 'res-3', text: 'How did you handle scalability in your projects? What bottlenecks did you encounter?',
    difficulty: 'medium', domain: 'all', mode: 'resume', type: 'scenario',
  },
  {
    id: 'res-4', text: 'What was the most technically complex feature you implemented? Walk me through your design decisions.',
    difficulty: 'hard', domain: 'all', mode: 'resume', type: 'practical',
  },
  {
    id: 'res-5', text: 'How did you ensure code quality and maintainability in your projects?',
    difficulty: 'medium', domain: 'all', mode: 'resume', type: 'practical',
  },
  {
    id: 'res-6', text: 'Describe the architecture of your most complex project. What trade-offs did you make?',
    difficulty: 'hard', domain: 'all', mode: 'resume', type: 'scenario',
  },
];

const ALL_QUESTIONS: Question[] = [
  ...DSA_QUESTIONS,
  ...DSA_CODING,
  ...WEB_QUESTIONS,
  ...AI_ML_QUESTIONS,
  ...CLOUD_QUESTIONS,
  ...SECURITY_QUESTIONS,
  ...DEVOPS_QUESTIONS,
  ...DB_QUESTIONS,
  ...MOBILE_QUESTIONS,
  ...BEHAVIORAL_QUESTIONS,
  ...RESUME_QUESTIONS,
];

export function getQuestionsForSession(
  domain: string,
  mode: string,
  difficulty: 'easy' | 'medium' | 'hard',
  companyStyle: string
): Question[] {
  let pool: Question[];

  if (mode === 'behavioral') {
    pool = BEHAVIORAL_QUESTIONS;
  } else if (mode === 'resume') {
    pool = RESUME_QUESTIONS;
  } else if (mode === 'coding') {
    pool = ALL_QUESTIONS.filter(q => q.mode === 'coding' && (q.domain === domain || q.domain === 'all'));
    if (pool.length === 0) pool = DSA_CODING;
  } else {
    pool = ALL_QUESTIONS.filter(q =>
      q.mode === 'technical' &&
      (q.domain === domain || q.domain === 'all' || domain.startsWith('web') && q.domain.startsWith('web'))
    );
    if (pool.length === 0) pool = DSA_QUESTIONS;
  }

  // Sort by difficulty
  const diffOrder = { easy: 0, medium: 1, hard: 2 };
  pool = [...pool].sort((a, b) => diffOrder[a.difficulty] - diffOrder[b.difficulty]);

  // Apply company style adjustments
  if (companyStyle === 'google' && mode !== 'behavioral') {
    pool = pool.filter(q => q.type === 'conceptual' || q.type === 'coding' || q.type === 'scenario');
  } else if (companyStyle === 'amazon') {
    const behavioral = BEHAVIORAL_QUESTIONS.slice(0, 2);
    pool = [...behavioral, ...pool];
  }

  return pool;
}

export function getNextQuestion(
  questions: Question[],
  usedIds: Set<string>,
  currentDifficulty: 'easy' | 'medium' | 'hard'
): Question | null {
  const available = questions.filter(q => !usedIds.has(q.id) && q.difficulty === currentDifficulty);
  if (available.length === 0) {
    // Try adjacent difficulties
    const allAvailable = questions.filter(q => !usedIds.has(q.id));
    if (allAvailable.length === 0) return null;
    return allAvailable[0];
  }
  return available[Math.floor(Math.random() * available.length)];
}
