import { useState } from "react";
import { Send, Clock, CheckCircle2, XCircle, Copy, Check } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { base44 } from "@/api/base44Client";

const statusConfig = {
  draft: { icon: Clock, color: "text-muted-foreground", bg: "bg-secondary", label: "Draft" },
  sent: { icon: Send, color: "text-blue-600", bg: "bg-blue-500/10", label: "Sent" },
  accepted: { icon: CheckCircle2, color: "text-emerald-600", bg: "bg-emerald-500/10", label: "Accepted" },
  ignored: { icon: XCircle, color: "text-destructive", bg: "bg-destructive/10", label: "Ignored" },
};

export default function ConnectionRequestList({ requests, onUpdate }) {
  const [copied, setCopied] = useState(null);

  async function handleStatusChange(id, status) {
    await base44.entities.ConnectionRequest.update(id, { status });
    onUpdate(id, status);
  }

  async function handleCopy(req) {
    await navigator.clipboard.writeText(req.message);
    setCopied(req.id);
    setTimeout(() => setCopied(null), 2000);
  }

  if (!requests.length) {
    return <p className="text-sm text-muted-foreground text-center py-8">No connection requests yet.</p>;
  }

  return (
    <div className="space-y-3">
      {requests.map((req) => {
        const s = statusConfig[req.status] || statusConfig.draft;
        const Icon = s.icon;
        return (
          <div key={req.id} className="bg-card border border-border rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-medium text-sm text-foreground">
                    {req.recruiter_name || "Recruiter"} · {req.company}
                  </p>
                  <Badge className={`${s.bg} ${s.color} border-0 text-xs`}>{s.label}</Badge>
                  {req.tone && <Badge variant="secondary" className="text-xs capitalize">{req.tone}</Badge>}
                </div>
                <p className="text-xs text-muted-foreground">{req.job_title} {req.recruiter_title ? `· ${req.recruiter_title}` : ""}</p>
              </div>
              <button onClick={() => handleCopy(req)} className="p-2 rounded-lg hover:bg-secondary transition-colors">
                {copied === req.id ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4 text-muted-foreground" />}
              </button>
            </div>

            <p className="text-sm text-muted-foreground bg-secondary/50 rounded-lg p-3 leading-relaxed">{req.message}</p>

            {req.status === "draft" && (
              <div className="flex gap-2">
                <button
                  onClick={() => handleStatusChange(req.id, "sent")}
                  className="text-xs px-3 py-1.5 rounded-lg bg-primary/10 text-primary font-medium hover:bg-primary/20 transition-colors"
                >
                  Mark Sent
                </button>
                <button
                  onClick={() => handleStatusChange(req.id, "accepted")}
                  className="text-xs px-3 py-1.5 rounded-lg bg-emerald-500/10 text-emerald-600 font-medium hover:bg-emerald-500/20 transition-colors"
                >
                  Mark Accepted
                </button>
              </div>
            )}
            {req.status === "sent" && (
              <div className="flex gap-2">
                <button
                  onClick={() => handleStatusChange(req.id, "accepted")}
                  className="text-xs px-3 py-1.5 rounded-lg bg-emerald-500/10 text-emerald-600 font-medium hover:bg-emerald-500/20 transition-colors"
                >
                  Accepted ✓
                </button>
                <button
                  onClick={() => handleStatusChange(req.id, "ignored")}
                  className="text-xs px-3 py-1.5 rounded-lg bg-destructive/10 text-destructive font-medium hover:bg-destructive/20 transition-colors"
                >
                  Ignored
                </button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}