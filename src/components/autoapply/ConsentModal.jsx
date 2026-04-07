import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ShieldCheck, FileText, Building2, MapPin, User, CheckCircle2, XCircle } from "lucide-react";
import MatchScoreRing from "../dashboard/MatchScoreRing";

const FIELDS_FILLED = [
  "Full Name", "Email Address", "Phone Number",
  "Resume (PDF)", "Cover Letter", "Years of Experience",
  "Current Location", "LinkedIn Profile",
];

export default function ConsentModal({ job, resume, open, onConfirm, onCancel }) {
  if (!job) return null;

  return (
    <Dialog open={open} onOpenChange={onCancel}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-heading flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-primary" />
            Review & Confirm Application
          </DialogTitle>
        </DialogHeader>

        <div className="mt-2 space-y-5">
          {/* Transparency notice */}
          <div className="bg-primary/5 border border-primary/20 rounded-xl p-4 text-sm text-muted-foreground">
            <p className="font-medium text-foreground mb-1">You are in control.</p>
            <p>No application is submitted without your explicit confirmation. Review all details below before proceeding.</p>
          </div>

          {/* Job Info */}
          <div className="flex items-center justify-between bg-secondary/50 rounded-xl p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <Building2 className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="font-heading font-semibold text-foreground">{job.title}</p>
                <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5">
                  <span>{job.company}</span>
                  {job.location && <><span>•</span><MapPin className="w-3 h-3" /><span>{job.location}</span></>}
                </div>
              </div>
            </div>
            {job.match_score > 0 && <MatchScoreRing score={job.match_score} size={55} label="" />}
          </div>

          {/* Resume being used */}
          <div className="flex items-center gap-3 p-3 rounded-lg bg-secondary/50">
            <FileText className="w-4 h-4 text-primary" />
            <div>
              <p className="text-xs text-muted-foreground">Resume being used</p>
              <p className="text-sm font-medium text-foreground">{resume?.title || "Primary Resume"}</p>
            </div>
          </div>

          {/* Fields being filled */}
          <div>
            <p className="text-xs font-heading font-semibold text-muted-foreground uppercase tracking-wider mb-2">
              Fields that will be filled
            </p>
            <div className="grid grid-cols-2 gap-1">
              {FIELDS_FILLED.map((field) => (
                <div key={field} className="flex items-center gap-2 text-xs text-muted-foreground">
                  <CheckCircle2 className="w-3 h-3 text-emerald-500 shrink-0" />
                  {field}
                </div>
              ))}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-2">
            <Button className="flex-1 gap-2" onClick={onConfirm}>
              <CheckCircle2 className="w-4 h-4" /> Confirm Apply
            </Button>
            <Button variant="outline" className="flex-1 gap-2 text-destructive hover:text-destructive" onClick={onCancel}>
              <XCircle className="w-4 h-4" /> Cancel
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}