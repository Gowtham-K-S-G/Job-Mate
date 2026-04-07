import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { motion } from "framer-motion";
import { Search, Sparkles, Loader2, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/use-toast";
import JobCard from "../components/jobs/JobCard";
import JobDetailModal from "../components/jobs/JobDetailModal";

export default function JobMatching() {
  const [jobs, setJobs] = useState([]);
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedJob, setSelectedJob] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    async function load() {
      const [jobData, resumeData] = await Promise.all([
        base44.entities.Job.list("-match_score", 50),
        base44.entities.Resume.list("-created_date", 5),
      ]);
      setJobs(jobData);
      setResumes(resumeData);
      setLoading(false);
    }
    load();
  }, []);

  async function handleSearch() {
    const primaryResume = resumes.find((r) => r.is_primary) || resumes[0];
    if (!primaryResume) {
      toast({ title: "Upload a resume first", description: "We need your resume to find matching jobs.", variant: "destructive" });
      return;
    }

    setSearching(true);

    const result = await base44.integrations.Core.InvokeLLM({
      prompt: `You are a job matching AI. Based on this resume profile, generate 8 realistic job listings that would be great matches. Include a mix of match scores.

Resume Profile:
- Skills: ${(primaryResume.skills || []).join(", ")}
- Experience: ${primaryResume.experience_years || 0} years
- Summary: ${primaryResume.summary || "N/A"}
- Education: ${primaryResume.education || "N/A"}
${searchQuery ? `- User is specifically searching for: ${searchQuery}` : ""}

For each job, provide: title, company, location, job_type, salary_range, description, required_skills (array), experience_required, match_score (0-100), match_reasons (array of why this matches), domain, posted_date.

Make jobs realistic with real-sounding companies and varied match scores (some 90+, some 60-80, some below 60).`,
      response_json_schema: {
        type: "object",
        properties: {
          jobs: {
            type: "array",
            items: {
              type: "object",
              properties: {
                title: { type: "string" },
                company: { type: "string" },
                location: { type: "string" },
                job_type: { type: "string" },
                salary_range: { type: "string" },
                description: { type: "string" },
                required_skills: { type: "array", items: { type: "string" } },
                experience_required: { type: "number" },
                match_score: { type: "number" },
                match_reasons: { type: "array", items: { type: "string" } },
                domain: { type: "string" },
                posted_date: { type: "string" },
              },
            },
          },
        },
      },
    });

    if (result.jobs?.length > 0) {
      const created = await base44.entities.Job.bulkCreate(result.jobs);
      setJobs((prev) => [...created, ...prev]);
    }

    setSearching(false);
  }

  async function handleApply(job) {
    const primaryResume = resumes.find((r) => r.is_primary) || resumes[0];

    const coverLetterResult = await base44.integrations.Core.InvokeLLM({
      prompt: `Write a professional, personalized cover letter for this job application.

Job: ${job.title} at ${job.company}
Job Description: ${job.description || "N/A"}
Required Skills: ${(job.required_skills || []).join(", ")}

Candidate Profile:
- Name: ${primaryResume?.full_name || "Candidate"}
- Skills: ${(primaryResume?.skills || []).join(", ")}
- Experience: ${primaryResume?.experience_years || 0} years
- Summary: ${primaryResume?.summary || "N/A"}

Write a compelling 3-paragraph cover letter that highlights relevant experience and enthusiasm.`,
    });

    await base44.entities.Application.create({
      job_id: job.id,
      resume_id: primaryResume?.id || "",
      job_title: job.title,
      company: job.company,
      status: "Ready",
      cover_letter: coverLetterResult,
      match_score: job.match_score || 0,
    });

    toast({ title: "Application created!", description: `Ready to apply for ${job.title} at ${job.company}` });
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto space-y-8">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-heading font-bold text-foreground">Job Matching</h1>
        <p className="text-muted-foreground mt-1">AI-powered job recommendations based on your resume profile.</p>
      </motion.div>

      {/* Search */}
      <div className="flex gap-3">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <Input
            placeholder="Search for specific roles, skills, or industries..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 h-12"
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          />
        </div>
        <Button onClick={handleSearch} disabled={searching} className="h-12 gap-2 px-6">
          {searching ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
          {searching ? "Finding..." : "Find Jobs"}
        </Button>
      </div>

      {/* Results */}
      {jobs.length === 0 ? (
        <div className="text-center py-16">
          <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
            <Target className="w-8 h-8 text-primary" />
          </div>
          <h3 className="font-heading font-semibold text-foreground text-lg">No jobs yet</h3>
          <p className="text-muted-foreground text-sm mt-1 max-w-md mx-auto">
            Upload a resume and click "Find Jobs" to get AI-powered job recommendations matched to your skills.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {jobs.map((job) => (
            <JobCard
              key={job.id}
              job={job}
              onApply={handleApply}
              onView={(j) => { setSelectedJob(j); setModalOpen(true); }}
            />
          ))}
        </div>
      )}

      <JobDetailModal
        job={selectedJob}
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onApply={handleApply}
      />
    </div>
  );
}