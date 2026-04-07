import { useState, useRef } from "react";
import { Upload, FileText, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { base44 } from "@/api/base44Client";

export default function ResumeUploader({ onUploadComplete }) {
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const fileRef = useRef(null);

  async function handleFile(file) {
    if (!file) return;
    setUploading(true);

    const { file_url } = await base44.integrations.Core.UploadFile({ file });

    const extractedData = await base44.integrations.Core.ExtractDataFromUploadedFile({
      file_url,
      json_schema: {
        type: "object",
        properties: {
          full_name: { type: "string" },
          email: { type: "string" },
          phone: { type: "string" },
          summary: { type: "string" },
          skills: { type: "array", items: { type: "string" } },
          experience_years: { type: "number" },
          education: { type: "string" },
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
        },
      },
    });

    const atsResult = await base44.integrations.Core.InvokeLLM({
      prompt: `Analyze this resume data as an ATS (Applicant Tracking System) expert. Score it from 0-100 on ATS compatibility and provide specific improvement suggestions.

Resume data: ${JSON.stringify(extractedData.output)}

Consider:
- Keyword optimization
- Format and structure clarity
- Skills presentation
- Experience descriptions (action verbs, quantified achievements)
- Overall completeness`,
      response_json_schema: {
        type: "object",
        properties: {
          ats_score: { type: "number" },
          feedback: {
            type: "array",
            items: { type: "string" },
          },
        },
      },
    });

    const resumeData = {
      title: file.name.replace(/\.[^/.]+$/, ""),
      file_url,
      full_name: extractedData.output?.full_name || "",
      email: extractedData.output?.email || "",
      phone: extractedData.output?.phone || "",
      summary: extractedData.output?.summary || "",
      skills: extractedData.output?.skills || [],
      experience_years: extractedData.output?.experience_years || 0,
      education: extractedData.output?.education || "",
      work_history: extractedData.output?.work_history || [],
      ats_score: atsResult.ats_score || 0,
      ats_feedback: atsResult.feedback || [],
      is_primary: true,
    };

    const created = await base44.entities.Resume.create(resumeData);
    setUploading(false);
    onUploadComplete(created);
  }

  function handleDrop(e) {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    handleFile(file);
  }

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
      onDragLeave={() => setDragOver(false)}
      onDrop={handleDrop}
      className={`border-2 border-dashed rounded-xl p-12 text-center transition-all duration-300 ${
        dragOver ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"
      } ${uploading ? "pointer-events-none opacity-60" : "cursor-pointer"}`}
      onClick={() => !uploading && fileRef.current?.click()}
    >
      <input
        ref={fileRef}
        type="file"
        accept=".pdf,.doc,.docx"
        className="hidden"
        onChange={(e) => handleFile(e.target.files[0])}
      />
      {uploading ? (
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-12 h-12 text-primary animate-spin" />
          <div>
            <p className="font-heading font-semibold text-foreground">Analyzing your resume...</p>
            <p className="text-sm text-muted-foreground mt-1">
              AI is extracting skills, scoring ATS compatibility, and generating insights
            </p>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center">
            <Upload className="w-8 h-8 text-primary" />
          </div>
          <div>
            <p className="font-heading font-semibold text-foreground">Drop your resume here</p>
            <p className="text-sm text-muted-foreground mt-1">
              PDF or DOCX — AI will extract skills, score ATS, and provide insights
            </p>
          </div>
          <Button variant="outline" className="mt-2">
            <FileText className="w-4 h-4 mr-2" /> Browse Files
          </Button>
        </div>
      )}
    </div>
  );
}