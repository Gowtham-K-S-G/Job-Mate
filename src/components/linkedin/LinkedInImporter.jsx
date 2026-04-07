import { useState } from "react";
import { Linkedin, Loader2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { base44 } from "@/api/base44Client";

export default function LinkedInImporter({ onImported }) {
  const [url, setUrl] = useState("");
  const [rawText, setRawText] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleImport() {
    if (!url.trim() && !rawText.trim()) return;
    setLoading(true);

    const extracted = await base44.integrations.Core.InvokeLLM({
      prompt: `Extract structured professional profile data from the following LinkedIn information.

LinkedIn URL: ${url || "not provided"}
Profile text/bio: ${rawText || "not provided"}

Extract all available fields. If a field isn't mentioned, omit it.`,
      response_json_schema: {
        type: "object",
        properties: {
          headline: { type: "string" },
          summary: { type: "string" },
          current_company: { type: "string" },
          current_role: { type: "string" },
          skills: { type: "array", items: { type: "string" } },
          work_history: {
            type: "array",
            items: {
              type: "object",
              properties: {
                company: { type: "string" },
                role: { type: "string" },
                duration: { type: "string" },
                description: { type: "string" },
              },
            },
          },
          education: { type: "string" },
          certifications: { type: "array", items: { type: "string" } },
          languages: { type: "array", items: { type: "string" } },
        },
      },
    });

    const profile = await base44.entities.LinkedInProfile.create({
      linkedin_url: url || "manual-import",
      ...extracted,
    });

    setLoading(false);
    onImported(profile);
  }

  return (
    <div className="bg-card border border-border rounded-xl p-6 space-y-5">
      {/* OAuth Notice */}
      <div className="flex items-start gap-3 bg-amber-500/10 border border-amber-500/20 rounded-xl p-4">
        <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-medium text-foreground">LinkedIn OAuth requires Builder+ plan</p>
          <p className="text-xs text-muted-foreground mt-0.5">
            Paste your LinkedIn URL and/or copy your profile summary below. Our AI will parse and import it automatically.
          </p>
        </div>
      </div>

      <div>
        <Label className="text-sm font-medium">LinkedIn Profile URL</Label>
        <Input
          placeholder="https://linkedin.com/in/yourprofile"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          className="mt-2"
        />
      </div>

      <div>
        <Label className="text-sm font-medium">
          Paste Profile Text <span className="text-muted-foreground font-normal">(headline, about, experience)</span>
        </Label>
        <Textarea
          placeholder="Copy and paste your LinkedIn About section, experience, skills, etc..."
          value={rawText}
          onChange={(e) => setRawText(e.target.value)}
          className="mt-2 min-h-[120px]"
        />
      </div>

      <Button onClick={handleImport} disabled={loading || (!url && !rawText)} className="gap-2 w-full">
        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Linkedin className="w-4 h-4" />}
        {loading ? "Importing & Parsing..." : "Import LinkedIn Profile"}
      </Button>
    </div>
  );
}