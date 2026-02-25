import { useMemo } from 'react';
import type { PerformanceReport } from '../backend';
import type { QnARecord } from './useInterviewFlow';
import type { BehavioralData } from './useBehavioralTracking';

const DOMAIN_TOPICS: Record<string, string[]> = {
  dsa: [
    'Arrays and Strings manipulation',
    'Linked Lists and Pointer techniques',
    'Trees and Graph traversal (BFS/DFS)',
    'Dynamic Programming patterns',
    'Sorting and Searching algorithms',
    'Hash Maps and Sets',
    'Stack and Queue applications',
    'Time and Space complexity analysis',
  ],
  'web-frontend': [
    'JavaScript event loop and async patterns',
    'React hooks and component lifecycle',
    'CSS layout (Flexbox, Grid)',
    'Browser rendering and performance optimization',
    'State management patterns',
    'Web accessibility (ARIA)',
    'TypeScript fundamentals',
  ],
  'web-backend': [
    'RESTful API design principles',
    'Authentication and Authorization (JWT, OAuth)',
    'Database query optimization',
    'Caching strategies (Redis)',
    'Microservices architecture',
    'API rate limiting and security',
    'Error handling and logging',
  ],
  'web-fullstack': [
    'Full-stack architecture patterns',
    'API design and integration',
    'Database design and ORM usage',
    'Authentication flows',
    'Deployment and CI/CD pipelines',
    'Performance optimization (frontend + backend)',
  ],
  'ai-ml': [
    'Supervised vs. Unsupervised learning',
    'Model evaluation metrics (precision, recall, F1)',
    'Overfitting, regularization techniques',
    'Neural network architectures',
    'Feature engineering and selection',
    'Gradient descent and optimization',
    'Transformer and attention mechanisms',
  ],
  cloud: [
    'Cloud service models (IaaS, PaaS, SaaS)',
    'Auto-scaling and load balancing',
    'Containerization (Docker, Kubernetes)',
    'Serverless architecture',
    'Cloud security best practices',
    'Cost optimization strategies',
    'High availability and disaster recovery',
  ],
  cybersecurity: [
    'OWASP Top 10 vulnerabilities',
    'Encryption and hashing algorithms',
    'Network security protocols (TLS/SSL)',
    'Authentication attack vectors',
    'Penetration testing fundamentals',
    'Secure coding practices',
    'Incident response procedures',
  ],
  devops: [
    'CI/CD pipeline design',
    'Docker and container orchestration',
    'Kubernetes architecture and deployment',
    'Infrastructure as Code (Terraform)',
    'Monitoring and observability (Prometheus, Grafana)',
    'GitOps workflows',
    'Site reliability engineering (SRE) principles',
  ],
  databases: [
    'SQL query optimization and indexing',
    'Database normalization (1NF, 2NF, 3NF)',
    'ACID properties and transactions',
    'NoSQL data modeling',
    'Replication and sharding strategies',
    'Query execution plans',
    'Database security and access control',
  ],
  mobile: [
    'Native vs. cross-platform trade-offs',
    'React Native / Flutter architecture',
    'Mobile app lifecycle management',
    'State management in mobile apps',
    'Performance optimization techniques',
    'Mobile security best practices',
    'App store deployment process',
  ],
  all: [
    'System design fundamentals',
    'Communication and presentation skills',
    'Problem-solving methodology',
    'Code review best practices',
  ],
};

const ROADMAP_TEMPLATES: Record<string, string> = {
  dsa: `**Week 1:** Review fundamental data structures (arrays, linked lists, stacks, queues, hash maps). Solve 2–3 easy LeetCode problems daily.\n\n**Week 2:** Study trees, graphs, and traversal algorithms (BFS/DFS). Practice medium-difficulty problems.\n\n**Week 3:** Focus on dynamic programming patterns (memoization, tabulation). Solve classic DP problems.\n\n**Week 4:** Mock interviews, system design basics, and review weak areas identified in this session.`,
  'web-frontend': `**Week 1:** Deep-dive into JavaScript fundamentals — closures, prototypes, async/await, event loop. Build a small project.\n\n**Week 2:** Master React hooks (useState, useEffect, useContext, useMemo). Study component patterns.\n\n**Week 3:** CSS layout mastery (Flexbox, Grid), responsive design, and browser performance optimization.\n\n**Week 4:** TypeScript, testing (Jest/RTL), and mock frontend interviews.`,
  'web-backend': `**Week 1:** Review REST API design, HTTP methods, status codes, and authentication patterns (JWT, OAuth2).\n\n**Week 2:** Database design, SQL optimization, indexing strategies, and ORM usage.\n\n**Week 3:** Microservices, caching (Redis), message queues, and API security.\n\n**Week 4:** System design practice, scalability patterns, and mock backend interviews.`,
  'ai-ml': `**Week 1:** Review supervised learning algorithms (linear regression, decision trees, SVMs) and evaluation metrics.\n\n**Week 2:** Study neural networks, backpropagation, and optimization algorithms (SGD, Adam).\n\n**Week 3:** Deep learning architectures (CNNs, RNNs, Transformers) and practical implementation.\n\n**Week 4:** MLOps, model deployment, and mock ML interviews.`,
  default: `**Week 1:** Review core concepts and fundamentals of your domain. Focus on areas flagged in this report.\n\n**Week 2:** Practice applied problems and build small projects to reinforce learning.\n\n**Week 3:** Study advanced topics and system design relevant to your domain.\n\n**Week 4:** Mock interviews, review weak areas, and refine communication skills.`,
};

function generateStrengths(qnaHistory: QnARecord[], domain: string): string[] {
  const avgTechnical =
    qnaHistory.reduce((sum, r) => sum + r.technicalScore, 0) / Math.max(qnaHistory.length, 1);
  const avgComm =
    qnaHistory.reduce((sum, r) => sum + r.communicationScore, 0) / Math.max(qnaHistory.length, 1);

  const strengths: string[] = [];

  if (avgTechnical >= 7) strengths.push('Strong technical knowledge and domain expertise');
  if (avgTechnical >= 5) strengths.push('Solid understanding of core concepts');
  if (avgComm >= 7) strengths.push('Clear and well-structured communication style');
  if (avgComm >= 5) strengths.push('Ability to articulate technical ideas effectively');

  const highScoreQuestions = qnaHistory.filter((r) => r.technicalScore >= 7);
  if (highScoreQuestions.length >= 2) {
    strengths.push(`Demonstrated depth in ${highScoreQuestions.length} out of ${qnaHistory.length} questions`);
  }

  if (qnaHistory.length >= 8) strengths.push('Completed the full interview with consistent engagement');

  if (strengths.length === 0) {
    strengths.push('Willingness to attempt all questions');
    strengths.push('Engagement throughout the interview process');
  }

  return strengths.slice(0, 5);
}

function generateImprovements(qnaHistory: QnARecord[], domain: string): string[] {
  const avgTechnical =
    qnaHistory.reduce((sum, r) => sum + r.technicalScore, 0) / Math.max(qnaHistory.length, 1);
  const avgComm =
    qnaHistory.reduce((sum, r) => sum + r.communicationScore, 0) / Math.max(qnaHistory.length, 1);

  const improvements: string[] = [];

  if (avgTechnical < 5) improvements.push('Strengthen foundational technical knowledge in core domain concepts');
  if (avgTechnical < 7) improvements.push('Provide more depth and detail in technical explanations');
  if (avgComm < 5) improvements.push('Work on structuring answers using frameworks like STAR or problem-solution-result');
  if (avgComm < 7) improvements.push('Use more precise technical vocabulary and terminology');

  const lowScoreQuestions = qnaHistory.filter((r) => r.technicalScore < 5);
  if (lowScoreQuestions.length >= 2) {
    improvements.push(`Review concepts covered in ${lowScoreQuestions.length} lower-scoring questions`);
  }

  improvements.push('Practice explaining complex concepts in simple, clear language');

  if (improvements.length === 0) {
    improvements.push('Continue practicing advanced topics to reach expert level');
  }

  return improvements.slice(0, 5);
}

function generateRecommendedTopics(domain: string, qnaHistory: QnARecord[]): string[] {
  const topics = DOMAIN_TOPICS[domain] || DOMAIN_TOPICS['all'];
  const avgScore =
    qnaHistory.reduce((sum, r) => sum + r.technicalScore, 0) / Math.max(qnaHistory.length, 1);

  // Return more topics if performance was lower
  const count = avgScore < 5 ? 6 : avgScore < 7 ? 4 : 3;
  return topics.slice(0, count);
}

export function usePerformanceReportGenerator(
  qnaHistory: QnARecord[],
  behavioralData: BehavioralData,
  domain: string,
  mode: string,
  difficultyReached: string,
  companyStyle: string
): PerformanceReport {
  return useMemo(() => {
    const count = Math.max(qnaHistory.length, 1);

    const avgTechnical = Math.round(
      qnaHistory.reduce((sum, r) => sum + r.technicalScore, 0) / count
    );
    const avgComm = Math.round(
      qnaHistory.reduce((sum, r) => sum + r.communicationScore, 0) / count
    );

    // Derive sub-scores from averages with slight variation
    const conceptual = Math.min(10, Math.max(1, avgTechnical + (qnaHistory.length > 5 ? 1 : 0)));
    const problemSolving = Math.min(10, Math.max(1, avgTechnical));
    const depth = Math.min(10, Math.max(1, Math.round((avgTechnical + avgComm) / 2)));
    const codingQuality = mode === 'coding'
      ? Math.min(10, Math.max(1, avgTechnical))
      : Math.min(10, Math.max(1, avgTechnical - 1));

    const clarity = Math.min(10, Math.max(1, avgComm + 1));
    const confidence = Math.min(10, Math.max(1, avgComm));
    const structure = Math.min(10, Math.max(1, avgComm));
    const vocabulary = Math.min(10, Math.max(1, avgTechnical - 1));

    const suspicionScore = behavioralData.suspicionScore;
    const focusScore = Math.round(behavioralData.focusScore / 10); // 0-10 scale

    const roadmap =
      ROADMAP_TEMPLATES[domain] || ROADMAP_TEMPLATES['default'];

    return {
      interviewSummary: {
        domain,
        mode,
        difficultyReached,
        companyStyle,
      },
      technicalScoreBreakdown: {
        conceptualUnderstanding: BigInt(conceptual),
        problemSolving: BigInt(problemSolving),
        depth: BigInt(depth),
        codingQuality: BigInt(codingQuality),
      },
      communicationScoreTable: {
        clarity: BigInt(clarity),
        confidence: BigInt(confidence),
        structure: BigInt(structure),
        technicalVocabulary: BigInt(vocabulary),
      },
      behavioralAnalysis: {
        focusLevel: BigInt(focusScore),
        cheatingSuspicionLevel: BigInt(suspicionScore),
        tabSwitchCount: BigInt(behavioralData.tabSwitchCount),
      },
      strengths: generateStrengths(qnaHistory, domain),
      areasOfImprovement: generateImprovements(qnaHistory, domain),
      recommendedTopics: generateRecommendedTopics(domain, qnaHistory),
      improvementRoadmap: roadmap,
    };
  }, [qnaHistory, behavioralData, domain, mode, difficultyReached, companyStyle]);
}
