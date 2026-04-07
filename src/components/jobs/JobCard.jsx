import { Building2, MapPin, Clock, DollarSign } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import MatchScoreRing from "../dashboard/MatchScoreRing";

export default function JobCard({ job, onApply, onView }) {
  return (
    <div className="bg-card border border-border rounded-xl p-5 hover:shadow-lg hover:shadow-primary/5 transition-all duration-200">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-heading font-semibold text-foreground">{job.title}</h3>
            {job.job_type && <Badge variant="secondary" className="text-xs">{job.job_type}</Badge>}
          </div>
          <div className="flex items-center gap-3 text-sm text-muted-foreground">
            <span className="flex items-center gap-1"><Building2 className="w-3 h-3" /> {job.company}</span>
            {job.location && <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {job.location}</span>}
          </div>
          {job.salary_range && (
            <span className="flex items-center gap-1 text-sm text-muted-foreground mt-1">
              <DollarSign className="w-3 h-3" /> {job.salary_range}
            </span>
          )}
        </div>
        {job.match_score > 0 && <MatchScoreRing score={job.match_score} size={60} label="" />}
      </div>

      {job.required_skills?.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-3">
          {job.required_skills.slice(0, 5).map((skill) => (
            <Badge key={skill} className="bg-primary/10 text-primary border-0 text-xs">{skill}</Badge>
          ))}
          {job.required_skills.length > 5 && (
            <Badge variant="secondary" className="text-xs">+{job.required_skills.length - 5}</Badge>
          )}
        </div>
      )}

      {job.match_reasons?.length > 0 && (
        <p className="text-xs text-muted-foreground mt-2 line-clamp-2">{job.match_reasons[0]}</p>
      )}

      <div className="flex gap-2 mt-4">
        <Button size="sm" className="flex-1" onClick={() => onApply(job)}>
          Apply Now
        </Button>
        <Button size="sm" variant="outline" onClick={() => onView(job)}>
          Details
        </Button>
      </div>
    </div>
  );
}