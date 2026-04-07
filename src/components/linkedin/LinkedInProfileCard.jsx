import { Linkedin, Briefcase, GraduationCap, Award, Globe } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";

export default function LinkedInProfileCard({ profile }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card border border-border rounded-xl overflow-hidden"
    >
      {/* Header */}
      <div className="bg-gradient-to-r from-[#0A66C2]/10 to-primary/5 p-6 border-b border-border">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-xl bg-[#0A66C2] flex items-center justify-center">
            <Linkedin className="w-7 h-7 text-white" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">{profile.linkedin_url}</p>
            {profile.headline && (
              <p className="font-heading font-semibold text-foreground mt-0.5">{profile.headline}</p>
            )}
            {profile.current_role && profile.current_company && (
              <p className="text-sm text-muted-foreground">
                {profile.current_role} at {profile.current_company}
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="p-6 space-y-5">
        {/* Summary */}
        {profile.summary && (
          <div>
            <p className="text-xs font-heading font-semibold text-muted-foreground uppercase tracking-wider mb-1">About</p>
            <p className="text-sm text-muted-foreground leading-relaxed">{profile.summary}</p>
          </div>
        )}

        {/* Skills */}
        {profile.skills?.length > 0 && (
          <div>
            <p className="text-xs font-heading font-semibold text-muted-foreground uppercase tracking-wider mb-2">Skills</p>
            <div className="flex flex-wrap gap-2">
              {profile.skills.map((s) => (
                <Badge key={s} className="bg-[#0A66C2]/10 text-[#0A66C2] border-0 text-xs">{s}</Badge>
              ))}
            </div>
          </div>
        )}

        {/* Work History */}
        {profile.work_history?.length > 0 && (
          <div>
            <p className="text-xs font-heading font-semibold text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-1">
              <Briefcase className="w-3 h-3" /> Experience
            </p>
            <div className="space-y-3">
              {profile.work_history.map((job, i) => (
                <div key={i} className="pl-3 border-l-2 border-[#0A66C2]/30">
                  <p className="text-sm font-medium text-foreground">{job.role}</p>
                  <p className="text-xs text-[#0A66C2] font-medium">{job.company}</p>
                  {job.duration && <p className="text-xs text-muted-foreground">{job.duration}</p>}
                  {job.description && <p className="text-xs text-muted-foreground mt-1">{job.description}</p>}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Education */}
        {profile.education && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <GraduationCap className="w-4 h-4 shrink-0" />
            <span>{profile.education}</span>
          </div>
        )}

        {/* Certifications */}
        {profile.certifications?.length > 0 && (
          <div>
            <p className="text-xs font-heading font-semibold text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-1">
              <Award className="w-3 h-3" /> Certifications
            </p>
            <div className="flex flex-wrap gap-2">
              {profile.certifications.map((c) => (
                <Badge key={c} variant="secondary" className="text-xs">{c}</Badge>
              ))}
            </div>
          </div>
        )}

        {/* Languages */}
        {profile.languages?.length > 0 && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Globe className="w-3 h-3 shrink-0" />
            <span>{profile.languages.join(", ")}</span>
          </div>
        )}
      </div>
    </motion.div>
  );
}