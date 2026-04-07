import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Building2, MapPin, DollarSign, Calendar, ExternalLink, Briefcase } from "lucide-react";
import MatchScoreRing from "../dashboard/MatchScoreRing";

export default function JobDetailModal({ job, open, onClose, onApply }) {
  if (!job) return null;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-heading text-xl">{job.title}</DialogTitle>
        </DialogHeader>

        <div className="space-y-6 mt-4">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <div className="flex items-center gap-3 text-sm text-muted-foreground">
                <span className="flex items-center gap-1"><Building2 className="w-4 h-4" /> {job.company}</span>
                {job.location && <span className="flex items-center gap-1"><MapPin className="w-4 h-4" /> {job.location}</span>}
              </div>
              <div className="flex items-center gap-3 text-sm text-muted-foreground">
                {job.salary_range && <span className="flex items-center gap-1"><DollarSign className="w-4 h-4" /> {job.salary_range}</span>}
                {job.job_type && <span className="flex items-center gap-1"><Briefcase className="w-4 h-4" /> {job.job_type}</span>}
                {job.posted_date && <span className="flex items-center gap-1"><Calendar className="w-4 h-4" /> {job.posted_date}</span>}
              </div>
            </div>
            {job.match_score > 0 && <MatchScoreRing score={job.match_score} size={80} label="Match" />}
          </div>

          {job.required_skills?.length > 0 && (
            <div>
              <h4 className="text-sm font-heading font-semibold mb-2">Required Skills</h4>
              <div className="flex flex-wrap gap-2">
                {job.required_skills.map((s) => (
                  <Badge key={s} className="bg-primary/10 text-primary border-0">{s}</Badge>
                ))}
              </div>
            </div>
          )}

          {job.match_reasons?.length > 0 && (
            <div>
              <h4 className="text-sm font-heading font-semibold mb-2">Why You Match</h4>
              <ul className="space-y-1">
                {job.match_reasons.map((r, i) => (
                  <li key={i} className="text-sm text-muted-foreground">• {r}</li>
                ))}
              </ul>
            </div>
          )}

          {job.description && (
            <div>
              <h4 className="text-sm font-heading font-semibold mb-2">Description</h4>
              <p className="text-sm text-muted-foreground whitespace-pre-line">{job.description}</p>
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <Button className="flex-1" onClick={() => onApply(job)}>Apply Now</Button>
            {job.source_url && (
              <Button variant="outline" onClick={() => window.open(job.source_url, "_blank")}>
                <ExternalLink className="w-4 h-4 mr-2" /> View Original
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}