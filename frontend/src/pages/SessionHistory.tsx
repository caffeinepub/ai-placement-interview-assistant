import { useNavigate } from '@tanstack/react-router';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useGetSessionSummaries, useGetSessionHistory } from '../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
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
  History,
  Plus,
  FileText,
  Clock,
  TrendingUp,
  ChevronRight,
} from 'lucide-react';
import type { PerformanceReport } from '../backend';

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

const MODE_LABELS: Record<string, string> = {
  technical: 'Technical Q&A',
  coding: 'Coding',
  behavioral: 'Behavioral',
  resume: 'Resume-Based',
};

function formatDate(timestamp: bigint): string {
  const ms = Number(timestamp);
  const date = new Date(ms);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function ScorePill({ score }: { score: string }) {
  if (score === 'In progress') {
    return (
      <Badge variant="outline" className="text-difficulty-medium border-difficulty-medium/40 bg-difficulty-medium/10 text-xs">
        In Progress
      </Badge>
    );
  }
  const num = parseInt(score, 10);
  if (isNaN(num)) {
    return <span className="text-muted-foreground text-sm">{score}</span>;
  }
  const color =
    num >= 7
      ? 'text-difficulty-easy border-difficulty-easy/40 bg-difficulty-easy/10'
      : num >= 5
      ? 'text-difficulty-medium border-difficulty-medium/40 bg-difficulty-medium/10'
      : 'text-difficulty-hard border-difficulty-hard/40 bg-difficulty-hard/10';
  return (
    <Badge variant="outline" className={`text-xs ${color}`}>
      {num}/10
    </Badge>
  );
}

export default function SessionHistory() {
  const navigate = useNavigate();
  const { identity } = useInternetIdentity();
  const { data: summaries, isLoading: summariesLoading } = useGetSessionSummaries();
  const { data: sessions, isLoading: sessionsLoading } = useGetSessionHistory();

  if (!identity) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <AlertCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
        <h2 className="text-xl font-semibold mb-2">Authentication Required</h2>
        <p className="text-muted-foreground">Please login to view your session history.</p>
      </div>
    );
  }

  const isLoading = summariesLoading || sessionsLoading;

  // Reverse to show newest first
  const reversedSummaries = summaries ? [...summaries].reverse() : [];
  const reversedSessions = sessions ? [...sessions].reverse() : [];

  // Stats
  const totalSessions = reversedSummaries.length;
  const completedSessions = reversedSummaries.filter((s) => s.hasReport).length;
  const avgScore = (() => {
    const scored = reversedSummaries.filter(
      (s) => s.hasReport && s.overallScoreSummary !== 'In progress'
    );
    if (scored.length === 0) return null;
    const total = scored.reduce((sum, s) => sum + parseInt(s.overallScoreSummary, 10), 0);
    return Math.round(total / scored.length);
  })();

  const handleViewReport = (index: number) => {
    // index is from reversed array, so actual index in original is (sessions.length - 1 - index)
    const session = reversedSessions[index];
    if (!session || !session.finalReport) return;

    const report: PerformanceReport = session.finalReport;
    const summary = reversedSummaries[index];

    // Build a minimal state to pass to the report page
    navigate({
      to: '/report',
      state: {
        domain: session.metadata.domain,
        mode: session.metadata.mode,
        difficulty: session.metadata.difficulty,
        companyStyle: session.metadata.companyStyle,
        qnaHistory: session.qnaHistory.map((q) => ({
          question: { id: '', text: q.questionText, difficulty: 'medium', domain: session.metadata.domain, mode: session.metadata.mode, type: 'conceptual' as const },
          answer: q.candidateAnswer,
          technicalScore: Number(q.technicalScore),
          communicationScore: Number(q.communicationScore),
        })),
        behavioralData: {
          tabSwitchCount: Number(report.behavioralAnalysis.tabSwitchCount),
          elapsedSeconds: 0,
          focusScore: Number(report.behavioralAnalysis.focusLevel) * 10,
          suspicionLevel: Number(report.behavioralAnalysis.cheatingSuspicionLevel) <= 2 ? 'Low' : Number(report.behavioralAnalysis.cheatingSuspicionLevel) <= 5 ? 'Moderate' : 'High',
          suspicionScore: Number(report.behavioralAnalysis.cheatingSuspicionLevel),
          observations: [],
        },
      } as unknown as Record<string, unknown>,
    });
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold mb-1 flex items-center gap-2">
            <History className="w-6 h-6 text-teal" />
            Session History
          </h1>
          <p className="text-sm text-muted-foreground">
            All your past interview sessions and performance reports.
          </p>
        </div>
        <Button
          onClick={() => navigate({ to: '/interview-setup' })}
          className="bg-teal text-navy hover:bg-teal-bright font-semibold"
        >
          <Plus className="w-4 h-4 mr-2" />
          New Interview
        </Button>
      </div>

      {/* Stats */}
      {!isLoading && totalSessions > 0 && (
        <div className="grid grid-cols-3 gap-4 mb-8">
          <Card className="bg-card border-border">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-teal">{totalSessions}</p>
              <p className="text-xs text-muted-foreground mt-1">Total Sessions</p>
            </CardContent>
          </Card>
          <Card className="bg-card border-border">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-difficulty-easy">{completedSessions}</p>
              <p className="text-xs text-muted-foreground mt-1">Completed</p>
            </CardContent>
          </Card>
          <Card className="bg-card border-border">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-foreground">
                {avgScore !== null ? `${avgScore}/10` : '—'}
              </p>
              <p className="text-xs text-muted-foreground mt-1">Avg Score</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Sessions Table */}
      <Card className="bg-card border-border">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <FileText className="w-4 h-4 text-teal" />
            Interview Sessions
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-6 space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-12 w-full bg-secondary" />
              ))}
            </div>
          ) : reversedSummaries.length === 0 ? (
            <div className="p-12 text-center">
              <History className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-40" />
              <h3 className="font-semibold mb-2">No Sessions Yet</h3>
              <p className="text-sm text-muted-foreground mb-6">
                Start your first AI-powered mock interview to see your history here.
              </p>
              <Button
                onClick={() => navigate({ to: '/interview-setup' })}
                className="bg-teal text-navy hover:bg-teal-bright"
              >
                Start First Interview
              </Button>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="border-border hover:bg-transparent">
                  <TableHead className="text-muted-foreground text-xs pl-6">Domain</TableHead>
                  <TableHead className="text-muted-foreground text-xs">Mode</TableHead>
                  <TableHead className="text-muted-foreground text-xs hidden sm:table-cell">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" /> Date
                    </span>
                  </TableHead>
                  <TableHead className="text-muted-foreground text-xs">
                    <span className="flex items-center gap-1">
                      <TrendingUp className="w-3 h-3" /> Score
                    </span>
                  </TableHead>
                  <TableHead className="text-muted-foreground text-xs text-right pr-6">
                    Action
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {reversedSummaries.map((summary, index) => (
                  <TableRow
                    key={index}
                    className="border-border hover:bg-secondary/30 transition-colors"
                  >
                    <TableCell className="pl-6">
                      <span className="text-sm font-medium">
                        {DOMAIN_LABELS[summary.domain] || summary.domain}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm text-muted-foreground">
                        {MODE_LABELS[summary.mode] || summary.mode}
                      </span>
                    </TableCell>
                    <TableCell className="hidden sm:table-cell">
                      <span className="text-xs text-muted-foreground">
                        {formatDate(summary.date)}
                      </span>
                    </TableCell>
                    <TableCell>
                      <ScorePill score={summary.overallScoreSummary} />
                    </TableCell>
                    <TableCell className="text-right pr-6">
                      {summary.hasReport ? (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleViewReport(index)}
                          className="text-teal hover:text-teal-bright hover:bg-teal/10 text-xs"
                        >
                          View Report
                          <ChevronRight className="w-3.5 h-3.5 ml-1" />
                        </Button>
                      ) : (
                        <span className="text-xs text-muted-foreground px-3">No report</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
