import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const difficultyColors = {
  Easy: "bg-emerald-500/10 text-emerald-600",
  Medium: "bg-amber-500/10 text-amber-600",
  Hard: "bg-destructive/10 text-destructive",
};

export default function QuestionCard({ question, index }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="bg-card border border-border rounded-xl overflow-hidden">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between p-4 text-left hover:bg-secondary/30 transition-colors"
      >
        <div className="flex items-center gap-3">
          <span className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-sm font-bold text-primary">
            {index + 1}
          </span>
          <div>
            <p className="text-sm font-medium text-foreground">{question.question}</p>
            <div className="flex items-center gap-2 mt-1">
              {question.category && (
                <Badge variant="secondary" className="text-xs">{question.category}</Badge>
              )}
              {question.difficulty && (
                <Badge className={`${difficultyColors[question.difficulty] || difficultyColors.Medium} border-0 text-xs`}>
                  {question.difficulty}
                </Badge>
              )}
            </div>
          </div>
        </div>
        {expanded ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
      </button>
      {expanded && question.suggested_answer && (
        <div className="px-4 pb-4 border-t border-border pt-3">
          <p className="text-xs font-heading font-semibold text-muted-foreground uppercase tracking-wider mb-2">Suggested Answer</p>
          <p className="text-sm text-muted-foreground leading-relaxed">{question.suggested_answer}</p>
        </div>
      )}
    </div>
  );
}