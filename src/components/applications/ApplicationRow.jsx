import { Building2, Calendar, MoreVertical } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import MatchScoreRing from "../dashboard/MatchScoreRing";

const statusColors = {
  Draft: "bg-secondary text-secondary-foreground",
  Ready: "bg-primary/10 text-primary",
  Applied: "bg-blue-500/10 text-blue-600",
  Interview: "bg-amber-500/10 text-amber-600",
  Offer: "bg-emerald-500/10 text-emerald-600",
  Rejected: "bg-destructive/10 text-destructive",
  Withdrawn: "bg-secondary text-muted-foreground",
};

export default function ApplicationRow({ app, onStatusChange, onDelete, onViewCover }) {
  const statuses = ["Draft", "Ready", "Applied", "Interview", "Offer", "Rejected", "Withdrawn"];

  return (
    <div className="bg-card border border-border rounded-xl p-4 flex items-center gap-4 hover:shadow-md transition-all">
      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
        <Building2 className="w-5 h-5 text-primary" />
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <h4 className="font-medium text-sm text-foreground truncate">{app.job_title}</h4>
          <Badge className={`${statusColors[app.status] || statusColors.Draft} border-0 font-medium text-xs`}>
            {app.status}
          </Badge>
        </div>
        <p className="text-xs text-muted-foreground">{app.company}</p>
        {app.applied_date && (
          <span className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
            <Calendar className="w-3 h-3" /> Applied {app.applied_date}
          </span>
        )}
      </div>

      {app.match_score > 0 && (
        <div className="hidden sm:block">
          <MatchScoreRing score={app.match_score} size={44} label="" />
        </div>
      )}

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <MoreVertical className="w-4 h-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {app.cover_letter && (
            <DropdownMenuItem onClick={() => onViewCover(app)}>View Cover Letter</DropdownMenuItem>
          )}
          {statuses.filter((s) => s !== app.status).map((status) => (
            <DropdownMenuItem key={status} onClick={() => onStatusChange(app.id, status)}>
              Move to {status}
            </DropdownMenuItem>
          ))}
          <DropdownMenuItem className="text-destructive" onClick={() => onDelete(app.id)}>
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}