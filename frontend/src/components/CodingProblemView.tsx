import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Code2, ChevronDown, ChevronUp } from 'lucide-react';
import type { CodingProblem } from '../utils/questionBank';

interface CodingProblemViewProps {
  problem: CodingProblem;
  questionTitle: string;
  code: string;
  explanation: string;
  onCodeChange: (code: string) => void;
  onExplanationChange: (explanation: string) => void;
  showComplexity: boolean;
}

export default function CodingProblemView({
  problem,
  questionTitle,
  code,
  explanation,
  onCodeChange,
  onExplanationChange,
  showComplexity,
}: CodingProblemViewProps) {
  const [showExamples, setShowExamples] = useState(true);

  return (
    <div className="space-y-4">
      {/* Problem Statement */}
      <Card className="bg-card border-border">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <Code2 className="w-4 h-4 text-teal" />
            <CardTitle className="text-base font-semibold">{questionTitle}</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-foreground leading-relaxed">{problem.statement}</p>

          {/* Examples */}
          <div>
            <button
              onClick={() => setShowExamples(!showExamples)}
              className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors mb-2"
            >
              {showExamples ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              Examples
            </button>
            {showExamples && (
              <div className="space-y-2">
                {problem.examples.map((ex, i) => (
                  <div key={i} className="code-block text-xs space-y-1">
                    <div><span className="text-muted-foreground">Input:</span> <span className="text-teal font-mono">{ex.input}</span></div>
                    <div><span className="text-muted-foreground">Output:</span> <span className="text-difficulty-easy font-mono">{ex.output}</span></div>
                    {ex.explanation && (
                      <div><span className="text-muted-foreground">Explanation:</span> <span className="text-foreground">{ex.explanation}</span></div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Constraints */}
          <div>
            <p className="text-xs font-semibold text-muted-foreground mb-2">Constraints</p>
            <ul className="space-y-1">
              {problem.constraints.map((c, i) => (
                <li key={i} className="text-xs text-muted-foreground font-mono flex items-start gap-2">
                  <span className="text-teal mt-0.5">•</span>
                  {c}
                </li>
              ))}
            </ul>
          </div>

          {/* Complexity (revealed after submission) */}
          {showComplexity && (
            <div className="rounded-lg border border-teal/20 bg-teal/5 p-3 animate-slide-in">
              <p className="text-xs font-semibold text-teal mb-2">Expected Complexity</p>
              <div className="flex gap-4 text-xs">
                <span><span className="text-muted-foreground">Time:</span> <span className="font-mono text-foreground">{problem.timeComplexity}</span></span>
                <span><span className="text-muted-foreground">Space:</span> <span className="font-mono text-foreground">{problem.spaceComplexity}</span></span>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Code Editor */}
      <div className="space-y-2">
        <Label className="text-sm font-medium flex items-center gap-2">
          <Code2 className="w-4 h-4 text-teal" />
          Your Solution
        </Label>
        <Textarea
          value={code}
          onChange={(e) => onCodeChange(e.target.value)}
          placeholder={`// Write your solution here\nfunction solution(input) {\n  // Your code\n}`}
          className="min-h-[200px] font-mono text-sm bg-secondary border-border focus:border-teal resize-y"
          spellCheck={false}
        />
      </div>

      {/* Explanation */}
      <div className="space-y-2">
        <Label className="text-sm font-medium">
          Explain Your Approach
          <span className="text-muted-foreground font-normal ml-2 text-xs">
            (describe your algorithm, complexity, and edge cases)
          </span>
        </Label>
        <Textarea
          value={explanation}
          onChange={(e) => onExplanationChange(e.target.value)}
          placeholder="Describe your approach, time/space complexity, and any edge cases you considered..."
          className="min-h-[100px] bg-secondary border-border focus:border-teal resize-none text-sm"
        />
      </div>
    </div>
  );
}
