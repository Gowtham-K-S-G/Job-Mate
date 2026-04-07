import { FileText, Star, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import MatchScoreRing from "../dashboard/MatchScoreRing";

export default function ResumeCard({ resume, onSelect, onDelete, selected }) {
  return (
    <div
      onClick={() => onSelect(resume)}
      className={`bg-card border rounded-xl p-5 cursor-pointer transition-all duration-200 hover:shadow-lg hover:shadow-primary/5 ${
        selected ? "border-primary ring-2 ring-primary/20" : "border-border"
      }`}
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <FileText className="w-5 h-5 text-primary" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="font-medium text-sm text-foreground">{resume.title}</h4>
              {resume.is_primary && <Star className="w-3 h-3 text-amber-500 fill-amber-500" />}
            </div>
            <p className="text-xs text-muted-foreground">{resume.full_name || "—"}</p>
          </div>
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-muted-foreground hover:text-destructive"
          onClick={(e) => {
            e.stopPropagation();
            onDelete(resume.id);
          }}
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      </div>
      <div className="mt-4 flex items-center justify-between">
        <div className="flex flex-wrap gap-1">
          {(resume.skills || []).slice(0, 3).map((skill) => (
            <Badge key={skill} variant="secondary" className="text-xs">
              {skill}
            </Badge>
          ))}
          {(resume.skills || []).length > 3 && (
            <Badge variant="secondary" className="text-xs">+{resume.skills.length - 3}</Badge>
          )}
        </div>
        {resume.ats_score > 0 && (
          <MatchScoreRing score={resume.ats_score} size={50} label="" />
        )}
      </div>
    </div>
  );
}