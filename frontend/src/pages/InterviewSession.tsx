import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from '@tanstack/react-router';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useInterviewFlow } from '../hooks/useInterviewFlow';
import { useBehavioralTracking } from '../hooks/useBehavioralTracking';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Card, CardHeader } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import BehavioralMonitor from '../components/BehavioralMonitor';
import CodingProblemView from '../components/CodingProblemView';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import {
  AlertCircle,
  Lightbulb,
  StopCircle,
  CheckCircle,
  MessageSquare,
  ChevronRight,
} from 'lucide-react';
import type { BehavioralData } from '../hooks/useBehavioralTracking';
import type { QnARecord } from '../hooks/useInterviewFlow';

interface SessionState {
  domain: string;
  mode: string;
  difficulty: string;
  companyStyle: string;
  resumeText: string;
}

interface ReportNavigationState {
  domain: string;
  mode: string;
  difficulty: string;
  companyStyle: string;
  qnaHistory: QnARecord[];
  behavioralData: BehavioralData;
}

const DIFFICULTY_COLORS: Record<string, string> = {
  easy: 'text-difficulty-easy border-difficulty-easy/40 bg-difficulty-easy/10',
  medium: 'text-difficulty-medium border-difficulty-medium/40 bg-difficulty-medium/10',
  hard: 'text-difficulty-hard border-difficulty-hard/40 bg-difficulty-hard/10',
};

const DOMAIN_LABELS: Record<string, string> = {
  dsa: 'DSA',
  'web-frontend': 'Web Frontend',
  'web-backend': 'Web Backend',
  'web-fullstack': 'Web Fullstack',
  'ai-ml': 'AI/ML',
  cloud: 'Cloud',
  cybersecurity: 'Cybersecurity',
  devops: 'DevOps',
  databases: 'Databases',
  mobile: 'Mobile',
};

export default function InterviewSession() {
  const navigate = useNavigate();
  const location = useLocation();
  const { identity } = useInternetIdentity();
  // Cast through unknown to avoid ParsedHistoryState overlap error
  const sessionState = (location.state as unknown as SessionState) || {};

  const domain = sessionState.domain || 'dsa';
  const mode = sessionState.mode || 'technical';
  const difficulty = (sessionState.difficulty as 'easy' | 'medium' | 'hard') || 'medium';
  const companyStyle = sessionState.companyStyle || 'none';

  const [answer, setAnswer] = useState('');
  const [codeAnswer, setCodeAnswer] = useState('');
  const [codeExplanation, setCodeExplanation] = useState('');

  const flow = useInterviewFlow(domain, mode, difficulty, companyStyle);
  const behavioral = useBehavioralTracking(!flow.isFinished);

  // Navigate to report when finished
  useEffect(() => {
    if (flow.isFinished && flow.qnaHistory.length > 0) {
      const behavioralData = behavioral.getBehavioralData();
      const timer = setTimeout(() => {
        const state: ReportNavigationState = {
          domain,
          mode,
          difficulty: flow.currentDifficulty,
          companyStyle,
          qnaHistory: flow.qnaHistory,
          behavioralData,
        };
        navigate({
          to: '/report',
          state: state as unknown as Record<string, unknown>,
        });
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [flow.isFinished, flow.qnaHistory.length]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!identity) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <AlertCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
        <h2 className="text-xl font-semibold mb-2">Authentication Required</h2>
        <p className="text-muted-foreground">Please login to access interview sessions.</p>
      </div>
    );
  }

  if (!sessionState.domain) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <AlertCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
        <h2 className="text-xl font-semibold mb-2">No Session Configured</h2>
        <p className="text-muted-foreground mb-6">Please configure your interview settings first.</p>
        <Button
          onClick={() => navigate({ to: '/interview-setup' })}
          className="bg-teal text-navy hover:bg-teal-bright"
        >
          Configure Interview
        </Button>
      </div>
    );
  }

  if (flow.isFinished) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <div className="w-16 h-16 rounded-full bg-teal/20 flex items-center justify-center mx-auto mb-6">
          <CheckCircle className="w-8 h-8 text-teal" />
        </div>
        <h2 className="text-2xl font-bold mb-2">Interview Complete!</h2>
        <p className="text-muted-foreground mb-2">Generating your performance report...</p>
        <div className="w-8 h-8 border-2 border-teal border-t-transparent rounded-full animate-spin mx-auto mt-4" />
      </div>
    );
  }

  const {
    currentQuestion,
    currentDifficulty,
    questionNumber,
    totalQuestions,
    showHint,
    hint,
    showComplexity,
    lastFeedback,
    isSubmitting,
  } = flow;

  if (!currentQuestion) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <p className="text-muted-foreground">No questions available for this configuration.</p>
        <Button
          onClick={() => navigate({ to: '/interview-setup' })}
          className="mt-4 bg-teal text-navy hover:bg-teal-bright"
        >
          Back to Setup
        </Button>
      </div>
    );
  }

  const isCoding = currentQuestion.type === 'coding';
  const progress = ((questionNumber - 1) / totalQuestions) * 100;

  const handleSubmit = async () => {
    if (isCoding) {
      if (!codeAnswer.trim() && !codeExplanation.trim()) return;
      await flow.submitAnswer(codeExplanation || 'No explanation provided', codeAnswer);
      setCodeAnswer('');
      setCodeExplanation('');
    } else {
      if (!answer.trim()) return;
      await flow.submitAnswer(answer);
      setAnswer('');
    }
  };

  const canSubmit = isCoding
    ? codeAnswer.trim().length > 0 || codeExplanation.trim().length > 0
    : answer.trim().length > 0;

  const difficultyLabel =
    currentDifficulty.charAt(0).toUpperCase() + currentDifficulty.slice(1);

  return (
    <div className="container mx-auto px-4 py-6 max-w-4xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl overflow-hidden flex-shrink-0">
            <img
              src="/assets/generated/interviewer-avatar.dim_256x256.png"
              alt="AI Interviewer"
              className="w-full h-full object-cover"
            />
          </div>
          <div>
            <h1 className="font-bold text-sm">AI Interviewer</h1>
            <p className="text-xs text-muted-foreground">
              {DOMAIN_LABELS[domain] || domain} · {mode}
              {companyStyle !== 'none' &&
                ` · ${companyStyle.charAt(0).toUpperCase() + companyStyle.slice(1)} Style`}
            </p>
          </div>
        </div>

        <BehavioralMonitor
          tabSwitchCount={behavioral.tabSwitchCount}
          elapsedSeconds={behavioral.elapsedSeconds}
          focusScore={behavioral.focusScore}
          suspicionLevel={behavioral.suspicionLevel}
        />
      </div>

      {/* Progress */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs text-muted-foreground">
            Question {questionNumber} of {totalQuestions}
          </span>
          <Badge
            variant="outline"
            className={`text-xs ${DIFFICULTY_COLORS[currentDifficulty] ?? ''}`}
          >
            {difficultyLabel}
          </Badge>
        </div>
        <Progress value={progress} className="h-1.5" />
      </div>

      {/* Last feedback */}
      {lastFeedback && questionNumber > 1 && (
        <div className="mb-4 p-3 rounded-lg border border-teal/20 bg-teal/5 flex items-start gap-2 animate-slide-in">
          <MessageSquare className="w-4 h-4 text-teal mt-0.5 flex-shrink-0" />
          <p className="text-xs text-muted-foreground">{lastFeedback}</p>
        </div>
      )}

      {/* Question */}
      <Card className="bg-card border-border mb-4">
        <CardHeader className="pb-3">
          <div className="flex items-start gap-3">
            <div className="w-6 h-6 rounded-full bg-teal/20 flex items-center justify-center flex-shrink-0 mt-0.5">
              <span className="text-teal text-xs font-bold">{questionNumber}</span>
            </div>
            <p className="text-sm font-medium leading-relaxed">{currentQuestion.text}</p>
          </div>
        </CardHeader>
      </Card>

      {/* Hint */}
      {showHint && hint && (
        <div className="mb-4 p-3 rounded-lg border border-yellow-500/20 bg-yellow-500/5 flex items-start gap-2 animate-slide-in">
          <Lightbulb className="w-4 h-4 text-yellow-400 mt-0.5 flex-shrink-0" />
          <p className="text-xs text-muted-foreground">{hint}</p>
        </div>
      )}

      {/* Answer area */}
      {isCoding && currentQuestion.codingProblem ? (
        <div className="mb-4">
          <CodingProblemView
            problem={currentQuestion.codingProblem}
            questionTitle={currentQuestion.text}
            code={codeAnswer}
            explanation={codeExplanation}
            onCodeChange={setCodeAnswer}
            onExplanationChange={setCodeExplanation}
            showComplexity={showComplexity}
          />
        </div>
      ) : (
        <div className="space-y-2 mb-4">
          <Textarea
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder="Type your answer here... Be thorough and explain your reasoning."
            className="min-h-[160px] bg-secondary border-border focus:border-teal resize-none text-sm"
            disabled={isSubmitting}
          />
        </div>
      )}

      {/* Action buttons */}
      <div className="flex items-center justify-between gap-3 mt-4">
        <div className="flex items-center gap-2">
          {/* Hint button */}
          {!showHint && (
            <Button
              variant="outline"
              size="sm"
              onClick={flow.requestHint}
              className="border-border hover:border-yellow-500/40 hover:text-yellow-400 text-xs"
            >
              <Lightbulb className="w-3.5 h-3.5 mr-1.5" />
              Request Hint
            </Button>
          )}

          {/* End interview */}
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="text-muted-foreground hover:text-destructive text-xs"
              >
                <StopCircle className="w-3.5 h-3.5 mr-1.5" />
                End Interview
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent className="bg-card border-border">
              <AlertDialogHeader>
                <AlertDialogTitle>End Interview Early?</AlertDialogTitle>
                <AlertDialogDescription className="text-muted-foreground">
                  You have answered {questionNumber - 1} of {totalQuestions} questions. Your
                  progress will be saved and a partial report will be generated.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel className="border-border">Continue</AlertDialogCancel>
                <AlertDialogAction
                  onClick={flow.endInterview}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                >
                  End Interview
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>

        {/* Submit */}
        <Button
          onClick={handleSubmit}
          disabled={!canSubmit || isSubmitting}
          className="bg-teal text-navy hover:bg-teal-bright font-semibold"
        >
          {isSubmitting ? (
            <span className="flex items-center gap-2">
              <div className="w-4 h-4 border-2 border-navy border-t-transparent rounded-full animate-spin" />
              Evaluating...
            </span>
          ) : questionNumber >= totalQuestions ? (
            <span className="flex items-center gap-2">
              Finish Interview <CheckCircle className="w-4 h-4" />
            </span>
          ) : (
            <span className="flex items-center gap-2">
              Submit Answer <ChevronRight className="w-4 h-4" />
            </span>
          )}
        </Button>
      </div>
    </div>
  );
}
