import { Eye, Clock, AlertTriangle, CheckCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface BehavioralMonitorProps {
  tabSwitchCount: number;
  elapsedSeconds: number;
  focusScore: number;
  suspicionLevel: 'Low' | 'Moderate' | 'High';
}

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export default function BehavioralMonitor({
  tabSwitchCount,
  elapsedSeconds,
  focusScore,
  suspicionLevel,
}: BehavioralMonitorProps) {
  const suspicionColor = {
    Low: 'text-difficulty-easy border-difficulty-easy/30 bg-difficulty-easy/10',
    Moderate: 'text-difficulty-medium border-difficulty-medium/30 bg-difficulty-medium/10',
    High: 'text-difficulty-hard border-difficulty-hard/30 bg-difficulty-hard/10',
  }[suspicionLevel];

  return (
    <div className="flex items-center gap-4 px-4 py-2 rounded-lg bg-secondary/50 border border-border text-xs">
      {/* Timer */}
      <div className="flex items-center gap-1.5 text-muted-foreground">
        <Clock className="w-3.5 h-3.5" />
        <span className="font-mono font-medium">{formatTime(elapsedSeconds)}</span>
      </div>

      {/* Focus */}
      <div className="flex items-center gap-1.5 text-muted-foreground">
        <Eye className="w-3.5 h-3.5" />
        <span>Focus: <span className="text-foreground font-medium">{focusScore}%</span></span>
      </div>

      {/* Tab switches */}
      {tabSwitchCount > 0 && (
        <div className="flex items-center gap-1.5 text-muted-foreground">
          <AlertTriangle className="w-3.5 h-3.5 text-difficulty-medium" />
          <span>Switches: <span className="text-foreground font-medium">{tabSwitchCount}</span></span>
        </div>
      )}

      {/* Suspicion level */}
      <Badge variant="outline" className={`text-xs px-2 py-0.5 ${suspicionColor}`}>
        {suspicionLevel === 'Low' && <CheckCircle className="w-3 h-3 mr-1" />}
        {suspicionLevel !== 'Low' && <AlertTriangle className="w-3 h-3 mr-1" />}
        {suspicionLevel}
      </Badge>
    </div>
  );
}
