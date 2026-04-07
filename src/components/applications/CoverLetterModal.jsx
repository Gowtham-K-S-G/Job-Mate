import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export default function CoverLetterModal({ app, open, onClose }) {
  if (!app) return null;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-heading">
            Cover Letter — {app.job_title} at {app.company}
          </DialogTitle>
        </DialogHeader>
        <div className="mt-4 prose prose-sm max-w-none">
          <p className="whitespace-pre-line text-sm text-muted-foreground leading-relaxed">
            {app.cover_letter}
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}