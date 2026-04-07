import { motion } from "framer-motion";
import { User, Mail, Phone, Briefcase, GraduationCap, AlertTriangle, CheckCircle2, Lightbulb } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import MatchScoreRing from "../dashboard/MatchScoreRing";

export default function ResumeDetail({ resume }) {
  if (!resume) {
    return (
      <div className="bg-card border border-border rounded-xl p-8 text-center">
        <p className="text-muted-foreground">Select a resume to view details</p>
      </div>
    );
  }

  return (
    <motion.div
      key={resume.id}
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className="bg-card border border-border rounded-xl overflow-hidden"
    >
      {/* Header */}
      <div className="p-6 border-b border-border bg-gradient-to-r from-primary/5 to-accent/5">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-heading font-bold text-xl text-foreground">{resume.title}</h3>
            <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
              {resume.full_name && (
                <span className="flex items-center gap-1"><User className="w-3 h-3" /> {resume.full_name}</span>
              )}
              {resume.email && (
                <span className="flex items-center gap-1"><Mail className="w-3 h-3" /> {resume.email}</span>
              )}
              {resume.phone && (
                <span className="flex items-center gap-1"><Phone className="w-3 h-3" /> {resume.phone}</span>
              )}
            </div>
          </div>
          <MatchScoreRing score={resume.ats_score || 0} size={100} label="ATS Score" />
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Summary */}
        {resume.summary && (
          <div>
            <h4 className="text-sm font-heading font-semibold text-foreground mb-2">Professional Summary</h4>
            <p className="text-sm text-muted-foreground leading-relaxed">{resume.summary}</p>
          </div>
        )}

        {/* Skills */}
        {resume.skills?.length > 0 && (
          <div>
            <h4 className="text-sm font-heading font-semibold text-foreground mb-2">Skills</h4>
            <div className="flex flex-wrap gap-2">
              {resume.skills.map((skill) => (
                <Badge key={skill} className="bg-primary/10 text-primary border-0">{skill}</Badge>
              ))}
            </div>
          </div>
        )}

        {/* Experience */}
        {resume.experience_years > 0 && (
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-accent/10 flex items-center justify-center">
              <Briefcase className="w-4 h-4 text-accent" />
            </div>
            <div>
              <p className="text-sm font-medium text-foreground">{resume.experience_years} years experience</p>
            </div>
          </div>
        )}

        {/* Education */}
        {resume.education && (
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center">
              <GraduationCap className="w-4 h-4 text-emerald-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-foreground">{resume.education}</p>
            </div>
          </div>
        )}

        {/* Work History */}
        {resume.work_history?.length > 0 && (
          <div>
            <h4 className="text-sm font-heading font-semibold text-foreground mb-3">Work History</h4>
            <div className="space-y-3">
              {resume.work_history.map((job, i) => (
                <div key={i} className="p-3 rounded-lg bg-secondary/50">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-foreground">{job.role}</p>
                    <span className="text-xs text-muted-foreground">{job.duration}</span>
                  </div>
                  <p className="text-xs text-primary font-medium">{job.company}</p>
                  {job.description && <p className="text-xs text-muted-foreground mt-1">{job.description}</p>}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ATS Feedback */}
        {resume.ats_feedback?.length > 0 && (
          <div>
            <h4 className="text-sm font-heading font-semibold text-foreground mb-3 flex items-center gap-2">
              <Lightbulb className="w-4 h-4 text-amber-500" /> ATS Improvement Tips
            </h4>
            <div className="space-y-2">
              {resume.ats_feedback.map((tip, i) => (
                <div key={i} className="flex items-start gap-2 text-sm">
                  <CheckCircle2 className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                  <span className="text-muted-foreground">{tip}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}