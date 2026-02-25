import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from '@tanstack/react-router';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useSaveFinalReport } from '../hooks/useQueries';
import { usePerformanceReportGenerator } from '../hooks/usePerformanceReportGenerator';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  AlertCircle,
  Printer,
  Home,
  History,
  CheckCircle,
  XCircle,
  BookOpen,
  BarChart3,
  MessageSquare,
  Eye,
  Zap,
  ChevronRight,
} from 'lucide-react';
import { toast } from 'sonner';
import type { QnARecord } from '../hooks/useInterviewFlow';
import type { BehavioralData } from '../hooks/useBehavioralTracking';

interface ReportState {
  domain: string;
  mode: string;
  difficulty: string;
  companyStyle: string;
  qnaHistory: QnARecord[];
  behavioralData: BehavioralData;
}

const DOMAIN_LABELS: Record<string, string> = {
  dsa: 'Data Structures & Algorithms',
  'web-frontend': 'Web Development — Frontend',
  'web-backend': 'Web Development — Backend',
  'web-fullstack': 'Web Development — Fullstack',
  'ai-ml': 'Artificial Intelligence / ML',
  cloud: 'Cloud Computing',
  cybersecurity: 'Cybersecurity',
  devops: 'DevOps',
  databases: 'Database Systems',
  mobile: 'Mobile Development',
};

const MODE_LABELS: Record<string, string> = {
  technical: 'Technical Q&A',
  coding: 'Coding Interview',
  behavioral: 'Behavioral / HR',
  resume: 'Resume-Based',
};

const COMPANY_LABELS: Record<string, string> = {
  none: 'Standard',
  google: 'Google Style',
  amazon: 'Amazon Style',
  microsoft: 'Microsoft Style',
  meta: 'Meta Style',
};

function ScoreBar({ score, max = 10 }: { score: number; max?: number }) {
  const pct = (score / max) * 100;
  const color =
    score >= 7 ? 'bg-difficulty-easy' : score >= 5 ? 'bg-difficulty-medium' : 'bg-difficulty-hard';
  return (
    <div className="flex items-center gap-3">
      <div className="flex-1 h-2 bg-secondary rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all ${color}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="text-sm font-mono font-semibold w-8 text-right">
        {score}/{max}
      </span>
    </div>
  );
}

function SuspicionBadge({ level }: { level: number }) {
  if (level <= 2) {
    return (
      <Badge
        variant="outline"
        className="text-difficulty-easy border-difficulty-easy/40 bg-difficulty-easy/10"
      >
        Low
      </Badge>
    );
  }
  if (level <= 5) {
    return (
      <Badge
        variant="outline"
        className="text-difficulty-medium border-difficulty-medium/40 bg-difficulty-medium/10"
      >
        Moderate
      </Badge>
    );
  }
  return (
    <Badge
      variant="outline"
      className="text-difficulty-hard border-difficulty-hard/40 bg-difficulty-hard/10"
    >
      High
    </Badge>
  );
}

const DEFAULT_BEHAVIORAL: BehavioralData = {
  tabSwitchCount: 0,
  elapsedSeconds: 0,
  focusScore: 100,
  suspicionLevel: 'Low',
  suspicionScore: 0,
  observations: [],
};

export default function PerformanceReport() {
  const navigate = useNavigate();
  const location = useLocation();
  const { identity } = useInternetIdentity();
  const { mutate: saveReport, isPending: isSaving } = useSaveFinalReport();
  const [reportSaved, setReportSaved] = useState(false);

  // Cast through unknown to avoid ParsedHistoryState overlap error
  const state = (location.state as unknown as ReportState) || {};
  const {
    domain = 'dsa',
    mode = 'technical',
    difficulty = 'medium',
    companyStyle = 'none',
    qnaHistory = [],
    behavioralData = DEFAULT_BEHAVIORAL,
  } = state;

  const report = usePerformanceReportGenerator(
    qnaHistory,
    behavioralData,
    domain,
    mode,
    difficulty,
    companyStyle
  );

  // Auto-save report on mount
  useEffect(() => {
    if (!reportSaved && identity && qnaHistory.length > 0) {
      saveReport(report, {
        onSuccess: () => {
          setReportSaved(true);
          toast.success('Report saved successfully');
        },
        onError: () => {
          toast.error('Failed to save report to backend');
        },
      });
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  if (!identity) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <AlertCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
        <h2 className="text-xl font-semibold mb-2">Authentication Required</h2>
        <p className="text-muted-foreground">Please login to view your report.</p>
      </div>
    );
  }

  if (qnaHistory.length === 0 && !state.domain) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <AlertCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
        <h2 className="text-xl font-semibold mb-2">No Report Data</h2>
        <p className="text-muted-foreground mb-6">
          Complete an interview session to generate a performance report.
        </p>
        <Button
          onClick={() => navigate({ to: '/interview-setup' })}
          className="bg-teal text-navy hover:bg-teal-bright"
        >
          Start Interview
        </Button>
      </div>
    );
  }

  const {
    technicalScoreBreakdown: tech,
    communicationScoreTable: comm,
    behavioralAnalysis: beh,
  } = report;

  const avgTech = Math.round(
    (Number(tech.conceptualUnderstanding) +
      Number(tech.problemSolving) +
      Number(tech.depth) +
      Number(tech.codingQuality)) /
      4
  );
  const avgComm = Math.round(
    (Number(comm.clarity) +
      Number(comm.confidence) +
      Number(comm.structure) +
      Number(comm.technicalVocabulary)) /
      4
  );
  const overallScore = Math.round((avgTech + avgComm) / 2);

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 no-print">
        <div>
          <h1 className="text-2xl font-bold mb-1">Performance Report</h1>
          <p className="text-sm text-muted-foreground">
            {isSaving ? 'Saving report...' : reportSaved ? '✓ Report saved' : 'Generating report...'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => window.print()}
            className="border-border hover:border-teal/40"
          >
            <Printer className="w-4 h-4 mr-2" />
            Print / Save PDF
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate({ to: '/history' })}
            className="border-border hover:border-teal/40"
          >
            <History className="w-4 h-4 mr-2" />
            History
          </Button>
          <Button
            size="sm"
            onClick={() => navigate({ to: '/interview-setup' })}
            className="bg-teal text-navy hover:bg-teal-bright"
          >
            New Interview
          </Button>
        </div>
      </div>

      {/* Overall Score Banner */}
      <Card className="bg-card border-border mb-6 overflow-hidden print-section">
        <div className="bg-gradient-to-r from-teal/10 to-transparent p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-widest mb-1">
                Overall Score
              </p>
              <div className="flex items-baseline gap-2">
                <span className="text-5xl font-bold text-gradient-teal">{overallScore}</span>
                <span className="text-xl text-muted-foreground">/10</span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-xs text-muted-foreground mb-1">Technical</p>
                <p className="font-bold text-lg">{avgTech}/10</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">Communication</p>
                <p className="font-bold text-lg">{avgComm}/10</p>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Interview Summary */}
      <Card className="bg-card border-border mb-6 print-section">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-teal" />
            Interview Summary
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: 'Domain', value: DOMAIN_LABELS[domain] || domain },
              { label: 'Mode', value: MODE_LABELS[mode] || mode },
              {
                label: 'Difficulty Reached',
                value: difficulty.charAt(0).toUpperCase() + difficulty.slice(1),
              },
              { label: 'Company Style', value: COMPANY_LABELS[companyStyle] || companyStyle },
            ].map(({ label, value }) => (
              <div key={label} className="space-y-1">
                <p className="text-xs text-muted-foreground">{label}</p>
                <p className="text-sm font-medium">{value}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Technical Score Breakdown */}
      <Card className="bg-card border-border mb-6 print-section">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <Zap className="w-4 h-4 text-teal" />
            Technical Score Breakdown
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow className="border-border hover:bg-transparent">
                <TableHead className="text-muted-foreground text-xs">Category</TableHead>
                <TableHead className="text-muted-foreground text-xs">Score</TableHead>
                <TableHead className="text-muted-foreground text-xs w-48">Progress</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {[
                { label: 'Conceptual Understanding', score: Number(tech.conceptualUnderstanding) },
                { label: 'Problem Solving', score: Number(tech.problemSolving) },
                { label: 'Depth of Explanation', score: Number(tech.depth) },
                { label: 'Coding Quality', score: Number(tech.codingQuality) },
              ].map(({ label, score }) => (
                <TableRow key={label} className="border-border hover:bg-secondary/30">
                  <TableCell className="text-sm font-medium">{label}</TableCell>
                  <TableCell className="text-sm font-mono">{score}/10</TableCell>
                  <TableCell>
                    <ScoreBar score={score} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Communication Score */}
      <Card className="bg-card border-border mb-6 print-section">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-teal" />
            Communication Score
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow className="border-border hover:bg-transparent">
                <TableHead className="text-muted-foreground text-xs">Category</TableHead>
                <TableHead className="text-muted-foreground text-xs">Score</TableHead>
                <TableHead className="text-muted-foreground text-xs w-48">Progress</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {[
                { label: 'Clarity', score: Number(comm.clarity) },
                { label: 'Confidence', score: Number(comm.confidence) },
                { label: 'Structure of Response', score: Number(comm.structure) },
                { label: 'Technical Vocabulary', score: Number(comm.technicalVocabulary) },
              ].map(({ label, score }) => (
                <TableRow key={label} className="border-border hover:bg-secondary/30">
                  <TableCell className="text-sm font-medium">{label}</TableCell>
                  <TableCell className="text-sm font-mono">{score}/10</TableCell>
                  <TableCell>
                    <ScoreBar score={score} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Behavioral Analysis */}
      <Card className="bg-card border-border mb-6 print-section">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <Eye className="w-4 h-4 text-teal" />
            Behavioral & Presence Analysis
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground">Focus Level</p>
              <p className="text-lg font-bold">{Number(beh.focusLevel)}/10</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground">Tab Switches</p>
              <p className="text-lg font-bold">{Number(beh.tabSwitchCount)}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground">Suspicion Level</p>
              <SuspicionBadge level={Number(beh.cheatingSuspicionLevel)} />
            </div>
          </div>
          {behavioralData.observations && behavioralData.observations.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-border">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Observations
              </p>
              {behavioralData.observations.map((obs, i) => (
                <p key={i} className="text-sm text-muted-foreground leading-relaxed">
                  {obs}
                </p>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Strengths & Improvements */}
      <div className="grid sm:grid-cols-2 gap-6 mb-6">
        <Card className="bg-card border-border print-section">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-difficulty-easy" />
              Strengths
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {report.strengths.map((s, i) => (
                <li key={i} className="flex items-start gap-2 text-sm">
                  <span className="text-difficulty-easy mt-1 flex-shrink-0">✓</span>
                  <span className="text-muted-foreground">{s}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card className="bg-card border-border print-section">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <XCircle className="w-4 h-4 text-difficulty-medium" />
              Areas of Improvement
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {report.areasOfImprovement.map((a, i) => (
                <li key={i} className="flex items-start gap-2 text-sm">
                  <span className="text-difficulty-medium mt-1 flex-shrink-0">→</span>
                  <span className="text-muted-foreground">{a}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>

      {/* Recommended Topics */}
      <Card className="bg-card border-border mb-6 print-section">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-teal" />
            Recommended Topics to Revise
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {report.recommendedTopics.map((topic, i) => (
              <Badge
                key={i}
                variant="outline"
                className="border-teal/30 text-teal bg-teal/5 text-xs px-3 py-1"
              >
                {topic}
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Improvement Roadmap */}
      <Card className="bg-card border-border mb-8 print-section">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <ChevronRight className="w-4 h-4 text-teal" />
            2–4 Week Improvement Roadmap
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {report.improvementRoadmap.split('\n\n').map((week, i) => {
              const lines = week.split('\n');
              const title = lines[0].replace(/\*\*/g, '');
              const content = lines.slice(1).join(' ').trim();
              return (
                <div key={i} className="flex gap-4">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-teal/20 flex items-center justify-center">
                    <span className="text-teal text-xs font-bold">{i + 1}</span>
                  </div>
                  <div className="flex-1 pb-4 border-b border-border last:border-0">
                    <p className="text-sm font-semibold text-foreground mb-1">{title}</p>
                    <p className="text-sm text-muted-foreground leading-relaxed">{content}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* CTA */}
      <div className="flex flex-col sm:flex-row gap-3 justify-center no-print">
        <Button
          onClick={() => navigate({ to: '/' })}
          variant="outline"
          className="border-border hover:border-teal/40"
        >
          <Home className="w-4 h-4 mr-2" />
          Home
        </Button>
        <Button
          onClick={() => navigate({ to: '/history' })}
          variant="outline"
          className="border-border hover:border-teal/40"
        >
          <History className="w-4 h-4 mr-2" />
          View All Sessions
        </Button>
        <Button
          onClick={() => navigate({ to: '/interview-setup' })}
          className="bg-teal text-navy hover:bg-teal-bright font-semibold"
        >
          Start New Interview
        </Button>
      </div>
    </div>
  );
}
