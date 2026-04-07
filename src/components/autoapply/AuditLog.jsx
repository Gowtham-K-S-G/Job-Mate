import { CheckCircle2, XCircle, Clock, AlertTriangle } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const statusConfig = {
  success: { icon: CheckCircle2, color: "text-emerald-600", bg: "bg-emerald-500/10", label: "Applied" },
  pending_review: { icon: Clock, color: "text-amber-600", bg: "bg-amber-500/10", label: "Pending Review" },
  blocked_consent: { icon: XCircle, color: "text-destructive", bg: "bg-destructive/10", label: "Blocked: Consent" },
  blocked_score: { icon: XCircle, color: "text-destructive", bg: "bg-destructive/10", label: "Blocked: Low Score" },
  blocked_blacklist: { icon: XCircle, color: "text-destructive", bg: "bg-destructive/10", label: "Blocked: Blacklist" },
  blocked_rate_limit: { icon: AlertTriangle, color: "text-amber-600", bg: "bg-amber-500/10", label: "Rate Limited" },
  cancelled: { icon: XCircle, color: "text-muted-foreground", bg: "bg-secondary", label: "Cancelled" },
};

export default function AuditLog({ logs = [] }) {
  if (logs.length === 0) {
    return (
      <div className="text-center py-10">
        <p className="text-muted-foreground text-sm">No activity logged yet.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {logs.map((log) => {
        const s = statusConfig[log.status] || statusConfig.cancelled;
        const Icon = s.icon;
        return (
          <div key={log.id} className="flex items-center gap-4 bg-card border border-border rounded-xl p-4">
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${s.bg}`}>
              <Icon className={`w-5 h-5 ${s.color}`} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <p className="text-sm font-medium text-foreground truncate">{log.job_title}</p>
                <Badge className={`${s.bg} ${s.color} border-0 text-xs`}>{s.label}</Badge>
              </div>
              <div className="flex items-center gap-3 text-xs text-muted-foreground mt-0.5">
                <span>{log.company}</span>
                {log.resume_title && <><span>•</span><span>{log.resume_title}</span></>}
                {log.consent_mode && <><span>•</span><span className="capitalize">{log.consent_mode.replace("_", " ")}</span></>}
              </div>
              {log.block_reason && (
                <p className="text-xs text-destructive mt-1">Reason: {log.block_reason}</p>
              )}
            </div>
            <div className="text-right shrink-0">
              {log.match_score > 0 && (
                <p className="text-sm font-bold text-primary">{log.match_score}%</p>
              )}
              <p className="text-xs text-muted-foreground mt-0.5">
                {log.applied_at ? new Date(log.applied_at).toLocaleDateString() : "—"}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}