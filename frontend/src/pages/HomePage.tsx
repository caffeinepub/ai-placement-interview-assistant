import { useNavigate } from '@tanstack/react-router';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import {
  Code2,
  Brain,
  Shield,
  Cloud,
  Database,
  Smartphone,
  Globe,
  GitBranch,
  ChevronRight,
  Zap,
  Target,
  BarChart3,
  LogIn,
} from 'lucide-react';

const DOMAINS = [
  { icon: Code2, label: 'DSA', color: 'text-teal' },
  { icon: Globe, label: 'Web Dev', color: 'text-blue-400' },
  { icon: Brain, label: 'AI / ML', color: 'text-purple-400' },
  { icon: Cloud, label: 'Cloud', color: 'text-sky-400' },
  { icon: Shield, label: 'Cybersecurity', color: 'text-red-400' },
  { icon: GitBranch, label: 'DevOps', color: 'text-orange-400' },
  { icon: Database, label: 'Databases', color: 'text-yellow-400' },
  { icon: Smartphone, label: 'Mobile', color: 'text-green-400' },
];

const FEATURES = [
  {
    icon: Zap,
    title: 'Adaptive Difficulty',
    description: 'Questions automatically adjust based on your performance — harder when you excel, simpler when you need support.',
  },
  {
    icon: Target,
    title: 'Deep Evaluation',
    description: 'Every answer is scored on conceptual understanding, depth, problem-solving, and communication quality.',
  },
  {
    icon: BarChart3,
    title: 'Structured Reports',
    description: 'Get a detailed performance report with strengths, improvement areas, and a personalized 2–4 week roadmap.',
  },
];

export default function HomePage() {
  const navigate = useNavigate();
  const { login, identity, isLoggingIn } = useInternetIdentity();
  const queryClient = useQueryClient();
  const isAuthenticated = !!identity;

  const handleStart = () => {
    if (isAuthenticated) {
      navigate({ to: '/interview-setup' });
    } else {
      login();
    }
  };

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        {/* Hero banner image */}
        <div className="absolute inset-0 z-0">
          <img
            src="/assets/generated/hero-banner.dim_1200x400.png"
            alt=""
            className="w-full h-full object-cover opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background/60 via-background/80 to-background" />
        </div>

        <div className="relative z-10 container mx-auto px-4 py-20 md:py-28 text-center">
          <Badge
            variant="outline"
            className="mb-6 border-teal/40 text-teal bg-teal/5 px-4 py-1.5 text-xs font-medium tracking-wider uppercase"
          >
            AI-Powered Interview Platform
          </Badge>

          <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-6 leading-tight">
            Ace Your Next
            <br />
            <span className="text-gradient-teal">Technical Interview</span>
          </h1>

          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
            Practice with an adaptive AI interviewer across 8 technical domains.
            Get deep feedback, behavioral analysis, and a personalized improvement roadmap.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              onClick={handleStart}
              disabled={isLoggingIn}
              size="lg"
              className="bg-teal text-navy hover:bg-teal-bright font-bold px-8 py-6 text-base glow-teal-sm"
            >
              {isLoggingIn ? (
                <span className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-navy border-t-transparent rounded-full animate-spin" />
                  Connecting...
                </span>
              ) : isAuthenticated ? (
                <span className="flex items-center gap-2">
                  Start Interview <ChevronRight className="w-5 h-5" />
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <LogIn className="w-5 h-5" />
                  Login to Start
                </span>
              )}
            </Button>
            {isAuthenticated && (
              <Button
                variant="outline"
                size="lg"
                onClick={() => navigate({ to: '/history' })}
                className="border-border hover:border-teal/50 px-8 py-6 text-base"
              >
                View History
              </Button>
            )}
          </div>
        </div>
      </section>

      {/* Domains */}
      <section className="container mx-auto px-4 py-16">
        <h2 className="text-center text-sm font-semibold text-muted-foreground uppercase tracking-widest mb-8">
          Supported Domains
        </h2>
        <div className="grid grid-cols-4 md:grid-cols-8 gap-4">
          {DOMAINS.map(({ icon: Icon, label, color }) => (
            <div
              key={label}
              className="flex flex-col items-center gap-2 p-3 rounded-xl bg-card border border-border hover:border-teal/30 transition-colors group cursor-default"
            >
              <Icon className={`w-6 h-6 ${color} group-hover:scale-110 transition-transform`} />
              <span className="text-xs text-muted-foreground font-medium text-center leading-tight">{label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="container mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h2 className="text-2xl md:text-3xl font-bold mb-3">Why InterviewAI?</h2>
          <p className="text-muted-foreground max-w-xl mx-auto">
            Built for serious candidates who want structured, data-driven interview preparation.
          </p>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {FEATURES.map(({ icon: Icon, title, description }) => (
            <Card key={title} className="bg-card border-border hover:border-teal/30 transition-colors">
              <CardContent className="p-6">
                <div className="w-10 h-10 rounded-lg bg-teal/10 flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5 text-teal" />
                </div>
                <h3 className="font-semibold text-foreground mb-2">{title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Interview Modes */}
      <section className="container mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h2 className="text-2xl md:text-3xl font-bold mb-3">Interview Modes</h2>
          <p className="text-muted-foreground max-w-xl mx-auto">
            Choose the format that matches your preparation goals.
          </p>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {[
            {
              title: 'Technical Q&A',
              badge: 'Conceptual',
              desc: 'Domain-specific questions with adaptive difficulty. Tests conceptual understanding, depth, and practical knowledge.',
              color: 'border-teal/30 bg-teal/5',
            },
            {
              title: 'Coding Interview',
              badge: 'Algorithmic',
              desc: 'Coding problems with constraints and I/O examples. Evaluated on correctness, optimization, and code quality.',
              color: 'border-blue-400/30 bg-blue-400/5',
            },
            {
              title: 'Behavioral / HR',
              badge: 'Soft Skills',
              desc: 'Situational questions assessing leadership, communication, conflict resolution, and cultural fit.',
              color: 'border-purple-400/30 bg-purple-400/5',
            },
          ].map(({ title, badge, desc, color }) => (
            <div key={title} className={`rounded-xl border p-6 ${color}`}>
              <Badge variant="outline" className="mb-3 text-xs">
                {badge}
              </Badge>
              <h3 className="font-semibold text-foreground mb-2">{title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      {!isAuthenticated && (
        <section className="container mx-auto px-4 py-16">
          <div className="rounded-2xl border border-teal/20 bg-teal/5 p-10 text-center">
            <h2 className="text-2xl md:text-3xl font-bold mb-3">Ready to Practice?</h2>
            <p className="text-muted-foreground mb-6 max-w-md mx-auto">
              Login to start your first AI-powered mock interview and track your progress over time.
            </p>
            <Button
              onClick={handleStart}
              disabled={isLoggingIn}
              size="lg"
              className="bg-teal text-navy hover:bg-teal-bright font-bold px-8"
            >
              {isLoggingIn ? 'Connecting...' : 'Get Started Free'}
            </Button>
          </div>
        </section>
      )}
    </div>
  );
}
