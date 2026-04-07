import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { motion } from "framer-motion";
import { MessageSquare, Sparkles, Loader2, Lightbulb } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/use-toast";
import QuestionCard from "../components/interview/QuestionCard";

export default function InterviewCoach() {
  const [preps, setPreps] = useState([]);
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [jobTitle, setJobTitle] = useState("");
  const [company, setCompany] = useState("");
  const [selectedPrep, setSelectedPrep] = useState(null);

  useEffect(() => {
    async function load() {
      const [prepData, resumeData] = await Promise.all([
        base44.entities.InterviewPrep.list("-created_date", 20),
        base44.entities.Resume.list("-created_date", 5),
      ]);
      setPreps(prepData);
      setResumes(resumeData);
      if (prepData.length > 0) setSelectedPrep(prepData[0]);
      setLoading(false);
    }
    load();
  }, []);

  async function handleGenerate() {
    if (!jobTitle || !company) {
      toast({ title: "Missing info", description: "Please enter a job title and company name.", variant: "destructive" });
      return;
    }

    setGenerating(true);
    const primaryResume = resumes.find((r) => r.is_primary) || resumes[0];

    const result = await base44.integrations.Core.InvokeLLM({
      prompt: `You are an expert interview coach. Generate comprehensive interview preparation for this role.

Job: ${jobTitle} at ${company}
Candidate Skills: ${(primaryResume?.skills || []).join(", ")}
Candidate Experience: ${primaryResume?.experience_years || 0} years
Candidate Background: ${primaryResume?.summary || "N/A"}

Generate:
1. 10 interview questions (mix of behavioral, technical, and situational)
2. For each question: category, difficulty (Easy/Medium/Hard), and a detailed suggested answer personalized to the candidate
3. 5 specific tips for interviewing at this company/role
4. Brief company research notes

Make answers specific, actionable, and personalized to the candidate's background.`,
      response_json_schema: {
        type: "object",
        properties: {
          questions: {
            type: "array",
            items: {
              type: "object",
              properties: {
                question: { type: "string" },
                category: { type: "string" },
                difficulty: { type: "string" },
                suggested_answer: { type: "string" },
              },
            },
          },
          tips: { type: "array", items: { type: "string" } },
          company_research: { type: "string" },
        },
      },
    });

    const prep = await base44.entities.InterviewPrep.create({
      job_title: jobTitle,
      company,
      questions: result.questions || [],
      tips: result.tips || [],
      company_research: result.company_research || "",
    });

    setPreps((prev) => [prep, ...prev]);
    setSelectedPrep(prep);
    setGenerating(false);
    setJobTitle("");
    setCompany("");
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
        <h1 className="text-3xl font-heading font-bold text-foreground">Interview Coach</h1>
        <p className="text-muted-foreground mt-1">AI-powered interview preparation tailored to your profile.</p>
      </motion.div>

      {/* Generate Form */}
      <div className="bg-card border border-border rounded-xl p-6">
        <h3 className="font-heading font-semibold text-foreground mb-4">Generate Interview Prep</h3>
        <div className="flex flex-col sm:flex-row gap-3">
          <Input
            placeholder="Job title (e.g., Senior Frontend Developer)"
            value={jobTitle}
            onChange={(e) => setJobTitle(e.target.value)}
            className="flex-1"
          />
          <Input
            placeholder="Company name"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            className="flex-1"
          />
          <Button onClick={handleGenerate} disabled={generating} className="gap-2 whitespace-nowrap">
            {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            {generating ? "Generating..." : "Generate"}
          </Button>
        </div>
      </div>

      {/* Content */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Prep List */}
        <div className="space-y-2">
          <h3 className="text-sm font-heading font-semibold text-muted-foreground uppercase tracking-wider mb-3">
            Sessions ({preps.length})
          </h3>
          {preps.map((prep) => (
            <button
              key={prep.id}
              onClick={() => setSelectedPrep(prep)}
              className={`w-full text-left p-3 rounded-lg transition-all ${
                selectedPrep?.id === prep.id
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary/50 hover:bg-secondary text-foreground"
              }`}
            >
              <p className="text-sm font-medium truncate">{prep.job_title}</p>
              <p className={`text-xs truncate ${selectedPrep?.id === prep.id ? "text-primary-foreground/70" : "text-muted-foreground"}`}>
                {prep.company}
              </p>
            </button>
          ))}
          {preps.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-4">No sessions yet</p>
          )}
        </div>

        {/* Prep Details */}
        <div className="lg:col-span-3">
          {selectedPrep ? (
            <motion.div key={selectedPrep.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <MessageSquare className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h2 className="font-heading font-bold text-xl text-foreground">{selectedPrep.job_title}</h2>
                  <p className="text-sm text-muted-foreground">{selectedPrep.company}</p>
                </div>
              </div>

              {/* Company Research */}
              {selectedPrep.company_research && (
                <div className="bg-card border border-border rounded-xl p-5">
                  <h4 className="font-heading font-semibold text-foreground mb-2">Company Research</h4>
                  <p className="text-sm text-muted-foreground leading-relaxed">{selectedPrep.company_research}</p>
                </div>
              )}

              {/* Tips */}
              {selectedPrep.tips?.length > 0 && (
                <div className="bg-card border border-border rounded-xl p-5">
                  <h4 className="font-heading font-semibold text-foreground mb-3 flex items-center gap-2">
                    <Lightbulb className="w-4 h-4 text-amber-500" /> Interview Tips
                  </h4>
                  <div className="space-y-2">
                    {selectedPrep.tips.map((tip, i) => (
                      <div key={i} className="flex items-start gap-2 text-sm">
                        <span className="w-5 h-5 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                          {i + 1}
                        </span>
                        <span className="text-muted-foreground">{tip}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Questions */}
              {selectedPrep.questions?.length > 0 && (
                <div>
                  <h4 className="font-heading font-semibold text-foreground mb-3">
                    Practice Questions ({selectedPrep.questions.length})
                  </h4>
                  <div className="space-y-3">
                    {selectedPrep.questions.map((q, i) => (
                      <QuestionCard key={i} question={q} index={i} />
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          ) : (
            <div className="text-center py-16">
              <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <MessageSquare className="w-8 h-8 text-primary" />
              </div>
              <h3 className="font-heading font-semibold text-foreground text-lg">No prep selected</h3>
              <p className="text-muted-foreground text-sm mt-1">Generate a new session or select an existing one.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}