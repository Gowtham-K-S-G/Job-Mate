import { Link } from "react-router-dom";
import { ArrowRight, Building2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const statusColors = {
  Draft: "bg-secondary text-secondary-foreground",
  Ready: "bg-primary/10 text-primary",
  Applied: "bg-blue-500/10 text-blue-600",
  Interview: "bg-amber-500/10 text-amber-600",
  Offer: "bg-emerald-500/10 text-emerald-600",
  Rejected: "bg-destructive/10 text-destructive",
  Withdrawn: "bg-secondary text-muted-foreground",
};

export default function RecentApplications({ applications = [] }) {
  if (applications.length === 0) {
    return (
      <div className="bg-card border border-border rounded-xl p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-heading font-semibold text-foreground">Recent Applications</h3>
        </div>
        <div className="text-center py-8">
          <p className="text-muted-foreground text-sm">No applications yet.</p>
          <Link to="/jobs" className="text-primary text-sm font-medium mt-2 inline-block hover:underline">
            Find jobs to apply →
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-card border border-border rounded-xl p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="font-heading font-semibold text-foreground">Recent Applications</h3>
        <Link to="/applications" className="text-sm text-primary font-medium flex items-center gap-1 hover:underline">
          View all <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
      <div className="space-y-3">
        {applications.slice(0, 5).map((app) => (
          <div key={app.id} className="flex items-center justify-between p-3 rounded-lg bg-secondary/50 hover:bg-secondary transition-colors">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <Building2 className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="font-medium text-sm text-foreground">{app.job_title}</p>
                <p className="text-xs text-muted-foreground">{app.company}</p>
              </div>
            </div>
            <Badge className={`${statusColors[app.status] || statusColors.Draft} border-0 font-medium`}>
              {app.status}
            </Badge>
          </div>
        ))}
      </div>
    </div>
  );
}