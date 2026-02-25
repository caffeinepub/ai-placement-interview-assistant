import { useState, useCallback, useRef } from 'react';
import { getQuestionsForSession, getNextQuestion, type Question } from '../utils/questionBank';
import { evaluateAnswer } from '../utils/answerEvaluator';
import { evaluateCodingSubmission } from '../utils/codingEvaluator';
import { useAppendQnaEntry } from './useQueries';

export interface QnARecord {
  question: Question;
  answer: string;
  technicalScore: number;
  communicationScore: number;
  hint?: string;
  showComplexity?: boolean;
}

export interface InterviewFlowState {
  currentQuestion: Question | null;
  currentDifficulty: 'easy' | 'medium' | 'hard';
  questionNumber: number;
  totalQuestions: number;
  qnaHistory: QnARecord[];
  isFinished: boolean;
  isSubmitting: boolean;
  showHint: boolean;
  hint: string;
  showComplexity: boolean;
  lastFeedback: string | null;
}

const MAX_QUESTIONS = 10;

const HINTS: Record<string, string> = {
  conceptual: 'Think about the core concept and try to explain it in simple terms first, then add technical details.',
  practical: 'Consider a real-world scenario where you have applied this. Walk through your thought process step by step.',
  scenario: 'Break the problem into smaller components. Consider trade-offs, scalability, and edge cases.',
  coding: 'Start with a brute-force approach, then think about optimizations. Consider time and space complexity.',
  behavioral: 'Use the STAR method: Situation, Task, Action, Result. Be specific and quantify outcomes where possible.',
};

export function useInterviewFlow(
  domain: string,
  mode: string,
  initialDifficulty: 'easy' | 'medium' | 'hard',
  companyStyle: string
) {
  const { mutateAsync: appendQna } = useAppendQnaEntry();
  const questionsRef = useRef<Question[]>(getQuestionsForSession(domain, mode, initialDifficulty, companyStyle));
  const usedIdsRef = useRef<Set<string>>(new Set());

  const getInitialQuestion = (): Question | null => {
    return getNextQuestion(questionsRef.current, usedIdsRef.current, initialDifficulty);
  };

  const [state, setState] = useState<InterviewFlowState>(() => {
    const firstQuestion = getInitialQuestion();
    if (firstQuestion) usedIdsRef.current.add(firstQuestion.id);
    return {
      currentQuestion: firstQuestion,
      currentDifficulty: initialDifficulty,
      questionNumber: 1,
      totalQuestions: MAX_QUESTIONS,
      qnaHistory: [],
      isFinished: false,
      isSubmitting: false,
      showHint: false,
      hint: '',
      showComplexity: false,
      lastFeedback: null,
    };
  });

  const adjustDifficulty = (score: number, current: 'easy' | 'medium' | 'hard'): 'easy' | 'medium' | 'hard' => {
    if (score >= 8) {
      if (current === 'easy') return 'medium';
      if (current === 'medium') return 'hard';
      return 'hard';
    } else if (score <= 3) {
      if (current === 'hard') return 'medium';
      if (current === 'medium') return 'easy';
      return 'easy';
    }
    return current;
  };

  const submitAnswer = useCallback(async (answer: string, codeAnswer?: string) => {
    const { currentQuestion, currentDifficulty, questionNumber, qnaHistory } = state;
    if (!currentQuestion || !answer.trim()) return;

    setState(prev => ({ ...prev, isSubmitting: true }));

    let technicalScore: number;
    let communicationScore: number;
    let feedback: string;

    if (currentQuestion.type === 'coding' && codeAnswer) {
      const evaluation = evaluateCodingSubmission(codeAnswer, answer);
      technicalScore = evaluation.overall;
      communicationScore = evaluation.explanation;
      feedback = evaluation.feedback.join(' ');
    } else {
      const evaluation = evaluateAnswer(answer, domain, currentQuestion.type);
      technicalScore = evaluation.technicalScore;
      communicationScore = evaluation.communicationScore;
      feedback = evaluation.feedback;
    }

    const record: QnARecord = {
      question: currentQuestion,
      answer: codeAnswer ? `${codeAnswer}\n\nExplanation: ${answer}` : answer,
      technicalScore,
      communicationScore,
    };

    // Save to backend
    try {
      await appendQna({
        questionText: currentQuestion.text,
        candidateAnswer: record.answer,
        technicalScore: BigInt(technicalScore),
        communicationScore: BigInt(communicationScore),
      });
    } catch (err) {
      // Continue even if backend save fails
    }

    const newHistory = [...qnaHistory, record];
    const newDifficulty = adjustDifficulty(technicalScore, currentDifficulty);
    const isLastQuestion = questionNumber >= MAX_QUESTIONS;

    if (isLastQuestion) {
      setState(prev => ({
        ...prev,
        qnaHistory: newHistory,
        isFinished: true,
        isSubmitting: false,
        showComplexity: true,
        lastFeedback: feedback,
      }));
      return;
    }

    const nextQuestion = getNextQuestion(questionsRef.current, usedIdsRef.current, newDifficulty);
    if (nextQuestion) usedIdsRef.current.add(nextQuestion.id);

    setState(prev => ({
      ...prev,
      currentQuestion: nextQuestion,
      currentDifficulty: newDifficulty,
      questionNumber: questionNumber + 1,
      qnaHistory: newHistory,
      isSubmitting: false,
      showHint: false,
      hint: '',
      showComplexity: false,
      lastFeedback: feedback,
    }));
  }, [state, domain, appendQna]);

  const requestHint = useCallback(() => {
    const { currentQuestion } = state;
    if (!currentQuestion) return;
    const hint = HINTS[currentQuestion.type] || HINTS['conceptual'];
    setState(prev => ({ ...prev, showHint: true, hint }));
  }, [state]);

  const endInterview = useCallback(async () => {
    setState(prev => ({ ...prev, isFinished: true }));
  }, []);

  const revealComplexity = useCallback(() => {
    setState(prev => ({ ...prev, showComplexity: true }));
  }, []);

  return {
    ...state,
    submitAnswer,
    requestHint,
    endInterview,
    revealComplexity,
  };
}
