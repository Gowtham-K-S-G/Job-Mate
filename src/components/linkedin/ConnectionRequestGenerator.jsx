import { useState } from "react";
import { Loader2, Sparkles, Copy, Send, Check, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { base44 } from "@/api/base44Client";

const TONES = [
  { key: "professional", label: "Professional", desc: "Formal, polished" },
  { key: "friendly", label: "Friendly", desc: "Warm, approachable" },
  { key: "concise", label: "Concise", desc: "Brief, to the point" },
];

export default function ConnectionRequestGenerator({ application, linkedInProfile, onSaved }) {
  const [recruiterName, setRecruiterName] = useState("");
  const [recruiterTitle, setRecruiterTitle] = useState("Recruiter");
  const [tone, setTone] = useState("professional");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  async function generate() {
    setLoading(true);
    const result = await base44.integrations.Core.InvokeLLM({
      prompt: `Write a LinkedIn connection request message from a job seeker to a recruiter.

Recruiter: ${recruiterName || "the recruiter"} (${recruiterTitle}) at ${application?.company || "the company"}
Job Applied For: ${application?.job_title || "a position"} at ${application?.company || "the company"}

Sender's Profile:
- Headline: ${linkedInProfile?.headline || "Professional"}
- Current Role: ${linkedInProfile?.current_role || "N/A"} at ${linkedInProfile?.current_company || "N/A"}
- Top Skills: ${(linkedInProfile?.skills || []).slice(0, 5).join(", ") || "N/A"}
- Background: ${linkedInProfile?.summary || "Experienced professional seeking new opportunities"}

Tone: ${tone}

Requirements:
- Max 300 characters (LinkedIn limit)
- Personalized, not generic
- Reference the specific role applied for
- ${tone === "concise" ? "Under 150 characters. Get straight to the point." : ""}
- ${tone === "friendly" ? "Start with a warm opener. Sound like a real human." : ""}
- ${tone === "professional" ? "Formal but not robotic. Show genuine interest." : ""}
- Do NOT start with 'Hi' alone — be specific

Return only the message text, nothing else.`,
    });

    setMessage(result);
    setLoading(false);
  }

  async function handleSave(status) {
    const req = await base44.entities.ConnectionRequest.create({
      application_id: application?.id || "",
      recruiter_name: recruiterName,
      recruiter_title: recruiterTitle,
      company: application?.company || "",
      job_title: application?.job_title || "",
      message,
      tone,
      status,
      ...(status === "sent" ? { sent_at: new Date().toISOString() } : {}),
    });
    onSaved(req);
  }

  async function handleCopy() {
    await navigator.clipboard.writeText(message);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="bg-card border border-border rounded-xl p-6 space-y-5">
      <div>
        <h4 className="font-heading font-semibold text-foreground">Generate Connection Request</h4>
        <p className="text-sm text-muted-foreground mt-0.5">
          AI-written message for {application?.company || "a company"} — personalized to your LinkedIn profile
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <Label className="text-sm">Recruiter Name <span className="text-muted-foreground">(optional)</span></Label>
          <Input
            placeholder="e.g. Sarah Johnson"
            value={recruiterName}
            onChange={(e) => setRecruiterName(e.target.value)}
            className="mt-2"
          />
        </div>
        <div>
          <Label className="text-sm">Recruiter Title</Label>
          <Input
            placeholder="e.g. Technical Recruiter"
            value={recruiterTitle}
            onChange={(e) => setRecruiterTitle(e.target.value)}
            className="mt-2"
          />
        </div>
      </div>

      {/* Tone Selector */}
      <div>
        <Label className="text-sm font-medium">Message Tone</Label>
        <div className="grid grid-cols-3 gap-2 mt-2">
          {TONES.map((t) => (
            <button
              key={t.key}
              onClick={() => setTone(t.key)}
              className={`p-3 rounded-xl border-2 text-left transition-all ${
                tone === t.key
                  ? "border-primary bg-primary/5"
                  : "border-border hover:border-primary/40"
              }`}
            >
              <p className={`text-sm font-medium ${tone === t.key ? "text-primary" : "text-foreground"}`}>{t.label}</p>
              <p className="text-xs text-muted-foreground">{t.desc}</p>
            </button>
          ))}
        </div>
      </div>

      <Button onClick={generate} disabled={loading} className="gap-2 w-full">
        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
        {loading ? "Generating..." : message ? "Regenerate" : "Generate Message"}
      </Button>

      {/* Generated Message */}
      {message && (
        <div className="space-y-3">
          <div className="relative bg-secondary/50 rounded-xl p-4 border border-border">
            <p className="text-sm text-foreground leading-relaxed pr-8">{message}</p>
            <div className="absolute top-3 right-3 flex items-center gap-1 text-xs text-muted-foreground">
              <span>{message.length}/300</span>
              {message.length > 300 && (
                <Badge className="bg-destructive/10 text-destructive border-0 text-xs ml-1">Too long</Badge>
              )}
            </div>
          </div>

          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={handleCopy} className="gap-2 flex-1">
              {copied ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
              {copied ? "Copied!" : "Copy"}
            </Button>
            <Button variant="outline" size="sm" onClick={() => handleSave("draft")} className="flex-1">
              Save Draft
            </Button>
            <Button size="sm" onClick={() => handleSave("sent")} className="gap-2 flex-1">
              <Send className="w-3 h-3" /> Mark Sent
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}