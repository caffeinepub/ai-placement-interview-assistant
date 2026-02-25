import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useCreateSession } from '../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import {
  Code2, Brain, Shield, Cloud, Database, Smartphone, Globe, GitBranch,
  ChevronRight, FileText, Terminal, Users, Building2, AlertCircle,
} from 'lucide-react';

const DOMAINS = [
  { id: 'dsa', label: 'Data Structures & Algorithms', icon: Code2, color: 'text-teal' },
  { id: 'web-frontend', label: 'Web Dev — Frontend', icon: Globe, color: 'text-blue-400' },
  { id: 'web-backend', label: 'Web Dev — Backend', icon: Database, color: 'text-indigo-400' },
  { id: 'web-fullstack', label: 'Web Dev — Fullstack', icon: Globe, color: 'text-cyan-400' },
  { id: 'ai-ml', label: 'AI / Machine Learning', icon: Brain, color: 'text-purple-400' },
  { id: 'cloud', label: 'Cloud Computing', icon: Cloud, color: 'text-sky-400' },
  { id: 'cybersecurity', label: 'Cybersecurity', icon: Shield, color: 'text-red-400' },
  { id: 'devops', label: 'DevOps', icon: GitBranch, color: 'text-orange-400' },
  { id: 'databases', label: 'Database Systems', icon: Database, color: 'text-yellow-400' },
  { id: 'mobile', label: 'Mobile Development', icon: Smartphone, color: 'text-green-400' },
];

const MODES = [
  {
    id: 'technical',
    label: 'Technical Q&A',
    icon: Terminal,
    desc: 'Domain-specific conceptual and practical questions with adaptive difficulty.',
  },
  {
    id: 'coding',
    label: 'Coding Interview',
    icon: Code2,
    desc: 'Algorithmic problems with code editor, constraints, and complexity evaluation.',
  },
  {
    id: 'behavioral',
    label: 'Behavioral / HR',
    icon: Users,
    desc: 'Situational questions assessing soft skills, leadership, and cultural fit.',
  },
  {
    id: 'resume',
    label: 'Resume-Based',
    icon: FileText,
    desc: 'Questions generated from your resume — skills, projects, and experience.',
  },
];

const COMPANIES = [
  { id: 'none', label: 'Standard' },
  { id: 'google', label: 'Google' },
  { id: 'amazon', label: 'Amazon' },
  { id: 'microsoft', label: 'Microsoft' },
  { id: 'meta', label: 'Meta' },
];

const DIFFICULTIES = [
  { id: 'easy', label: 'Easy', desc: 'Fundamentals & basics' },
  { id: 'medium', label: 'Medium', desc: 'Intermediate concepts' },
  { id: 'hard', label: 'Hard', desc: 'Advanced & expert level' },
];

export default function InterviewSetup() {
  const navigate = useNavigate();
  const { identity } = useInternetIdentity();
  const { mutate: createSession, isPending } = useCreateSession();

  const [selectedDomain, setSelectedDomain] = useState('');
  const [selectedMode, setSelectedMode] = useState('');
  const [selectedCompany, setSelectedCompany] = useState('none');
  const [selectedDifficulty, setSelectedDifficulty] = useState('medium');
  const [resumeText, setResumeText] = useState('');

  if (!identity) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <AlertCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
        <h2 className="text-xl font-semibold mb-2">Authentication Required</h2>
        <p className="text-muted-foreground">Please login to start an interview session.</p>
      </div>
    );
  }

  const canStart = selectedDomain && selectedMode;

  const handleStart = () => {
    if (!canStart) return;

    const metadata = {
      domain: selectedDomain,
      mode: selectedMode,
      difficulty: selectedDifficulty,
      companyStyle: selectedCompany,
      timestamp: BigInt(Date.now()),
    };

    createSession(metadata, {
      onSuccess: () => {
        navigate({
          to: '/interview',
          state: {
            domain: selectedDomain,
            mode: selectedMode,
            difficulty: selectedDifficulty,
            companyStyle: selectedCompany,
            resumeText: resumeText,
          } as Record<string, unknown>,
        });
      },
      onError: (err) => {
        toast.error('Failed to create session. Please try again.');
        console.error(err);
      },
    });
  };

  return (
    <div className="container mx-auto px-4 py-10 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Configure Your Interview</h1>
        <p className="text-muted-foreground">
          Select your domain, mode, and preferences to begin your AI-powered mock interview.
        </p>
      </div>

      <div className="space-y-8">
        {/* Domain Selection */}
        <Card className="bg-card border-border">
          <CardHeader className="pb-4">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-teal/20 text-teal text-xs flex items-center justify-center font-bold">1</span>
              Select Domain
              {selectedDomain && (
                <Badge variant="outline" className="ml-auto border-teal/40 text-teal text-xs">
                  {DOMAINS.find(d => d.id === selectedDomain)?.label}
                </Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
              {DOMAINS.map(({ id, label, icon: Icon, color }) => (
                <button
                  key={id}
                  onClick={() => setSelectedDomain(id)}
                  className={`flex flex-col items-center gap-2 p-3 rounded-xl border text-center transition-all ${
                    selectedDomain === id
                      ? 'border-teal bg-teal/10 shadow-teal-sm'
                      : 'border-border bg-secondary/30 hover:border-teal/30 hover:bg-secondary/60'
                  }`}
                >
                  <Icon className={`w-5 h-5 ${color}`} />
                  <span className="text-xs font-medium leading-tight">{label}</span>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Mode Selection */}
        <Card className="bg-card border-border">
          <CardHeader className="pb-4">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-teal/20 text-teal text-xs flex items-center justify-center font-bold">2</span>
              Interview Mode
              {selectedMode && (
                <Badge variant="outline" className="ml-auto border-teal/40 text-teal text-xs">
                  {MODES.find(m => m.id === selectedMode)?.label}
                </Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid sm:grid-cols-2 gap-3">
              {MODES.map(({ id, label, icon: Icon, desc }) => (
                <button
                  key={id}
                  onClick={() => setSelectedMode(id)}
                  className={`flex items-start gap-3 p-4 rounded-xl border text-left transition-all ${
                    selectedMode === id
                      ? 'border-teal bg-teal/10 shadow-teal-sm'
                      : 'border-border bg-secondary/30 hover:border-teal/30 hover:bg-secondary/60'
                  }`}
                >
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                    selectedMode === id ? 'bg-teal/20' : 'bg-secondary'
                  }`}>
                    <Icon className={`w-4 h-4 ${selectedMode === id ? 'text-teal' : 'text-muted-foreground'}`} />
                  </div>
                  <div>
                    <div className="font-medium text-sm">{label}</div>
                    <div className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{desc}</div>
                  </div>
                </button>
              ))}
            </div>

            {/* Resume text area */}
            {selectedMode === 'resume' && (
              <div className="mt-4 space-y-2 animate-slide-in">
                <Label className="text-sm font-medium">
                  Paste Your Resume <span className="text-muted-foreground font-normal">(optional but recommended)</span>
                </Label>
                <Textarea
                  placeholder="Paste your resume text here — skills, experience, projects, education..."
                  value={resumeText}
                  onChange={(e) => setResumeText(e.target.value)}
                  className="min-h-[140px] bg-secondary border-border focus:border-teal font-mono text-sm resize-none"
                />
                <p className="text-xs text-muted-foreground">
                  The AI will generate questions based on your specific skills and projects.
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Difficulty */}
        <Card className="bg-card border-border">
          <CardHeader className="pb-4">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-teal/20 text-teal text-xs flex items-center justify-center font-bold">3</span>
              Starting Difficulty
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-3">
              {DIFFICULTIES.map(({ id, label, desc }) => (
                <button
                  key={id}
                  onClick={() => setSelectedDifficulty(id)}
                  className={`flex-1 p-3 rounded-xl border text-center transition-all ${
                    selectedDifficulty === id
                      ? id === 'easy'
                        ? 'border-difficulty-easy bg-difficulty-easy/10'
                        : id === 'medium'
                        ? 'border-difficulty-medium bg-difficulty-medium/10'
                        : 'border-difficulty-hard bg-difficulty-hard/10'
                      : 'border-border bg-secondary/30 hover:border-border/80'
                  }`}
                >
                  <div className={`text-sm font-semibold ${
                    selectedDifficulty === id
                      ? id === 'easy' ? 'text-difficulty-easy' : id === 'medium' ? 'text-difficulty-medium' : 'text-difficulty-hard'
                      : 'text-foreground'
                  }`}>
                    {label}
                  </div>
                  <div className="text-xs text-muted-foreground mt-0.5">{desc}</div>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Company Style */}
        <Card className="bg-card border-border">
          <CardHeader className="pb-4">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-teal/20 text-teal text-xs flex items-center justify-center font-bold">4</span>
              Company Style
              <span className="text-xs text-muted-foreground font-normal ml-1">(optional)</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {COMPANIES.map(({ id, label }) => (
                <button
                  key={id}
                  onClick={() => setSelectedCompany(id)}
                  className={`px-4 py-2 rounded-lg border text-sm font-medium transition-all ${
                    selectedCompany === id
                      ? 'border-teal bg-teal/10 text-teal'
                      : 'border-border bg-secondary/30 text-muted-foreground hover:border-teal/30 hover:text-foreground'
                  }`}
                >
                  {id !== 'none' && <Building2 className="w-3 h-3 inline mr-1.5" />}
                  {label}
                </button>
              ))}
            </div>
            {selectedCompany !== 'none' && (
              <p className="text-xs text-muted-foreground mt-3">
                {selectedCompany === 'google' && '🔍 Google style: Strong DSA focus + system design thinking'}
                {selectedCompany === 'amazon' && '📦 Amazon style: Leadership principles + ownership mindset'}
                {selectedCompany === 'microsoft' && '🪟 Microsoft style: Design thinking + collaboration emphasis'}
                {selectedCompany === 'meta' && '📘 Meta style: Product sense + scalability challenges'}
              </p>
            )}
          </CardContent>
        </Card>

        {/* Start Button */}
        <div className="flex items-center justify-between pt-2">
          <p className="text-sm text-muted-foreground">
            {!canStart && 'Select a domain and mode to continue'}
          </p>
          <Button
            onClick={handleStart}
            disabled={!canStart || isPending}
            size="lg"
            className="bg-teal text-navy hover:bg-teal-bright font-bold px-8 glow-teal-sm"
          >
            {isPending ? (
              <span className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-navy border-t-transparent rounded-full animate-spin" />
                Starting...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                Begin Interview <ChevronRight className="w-5 h-5" />
              </span>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
