import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { motion } from "framer-motion";
import { Bot, Settings, ClipboardList, ToggleLeft, ToggleRight, Plus, X, Loader2, Sparkles, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "@/components/ui/use-toast";
import ConsentModeCard from "../components/autoapply/ConsentModeCard";
import ConsentModal from "../components/autoapply/ConsentModal";
import AuditLog from "../components/autoapply/AuditLog";
import { checkConsent, getTodayCount } from "../lib/consentEngine";

export default function AutoApply() {
  const [settings, setSettings] = useState(null);
  const [logs, setLogs] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [previewJob, setPreviewJob] = useState(null);
  const [consentOpen, setConsentOpen] = useState(false);
  const [processing, setProcessing] = useState(null);

  // Tag inputs
  const [roleInput, setRoleInput] = useState("");
  const [locationInput, setLocationInput] = useState("");
  const [blacklistInput, setBlacklistInput] = useState("");
  const [whitelistInput, setWhitelistInput] = useState("");

  useEffect(() => {
    async function load() {
      const [settingsData, logData, jobData, resumeData] = await Promise.all([
        base44.entities.AutoApplySettings.list("-created_date", 1),
        base44.entities.AutoApplyLog.list("-created_date", 50),
        base44.entities.Job.list("-match_score", 20),
        base44.entities.Resume.list("-created_date", 5),
      ]);
      setSettings(settingsData[0] || {
        consent_mode: "manual",
        auto_apply_enabled: false,
        min_match_score: 70,
        max_applications_per_day: 10,
        preferred_roles: [],
        preferred_locations: [],
        company_blacklist: [],
        company_whitelist: [],
        preferred_job_types: [],
      });
      setLogs(logData);
      setJobs(jobData);
      setResumes(resumeData);
      setLoading(false);
    }
    load();
  }, []);

  async function saveSettings() {
    setSaving(true);
    if (settings.id) {
      const updated = await base44.entities.AutoApplySettings.update(settings.id, settings);
      setSettings(updated);
    } else {
      const created = await base44.entities.AutoApplySettings.create(settings);
      setSettings(created);
    }
    setSaving(false);
    toast({ title: "Settings saved!", description: "Your auto-apply preferences have been updated." });
  }

  function addTag(field, value, inputSetter) {
    if (!value.trim()) return;
    setSettings((prev) => ({ ...prev, [field]: [...(prev[field] || []), value.trim()] }));
    inputSetter("");
  }

  function removeTag(field, index) {
    setSettings((prev) => ({ ...prev, [field]: prev[field].filter((_, i) => i !== index) }));
  }

  function handleSmartApply(job) {
    const primaryResume = resumes.find((r) => r.is_primary) || resumes[0];
    if (!primaryResume) {
      toast({ title: "No resume found", description: "Upload a resume first.", variant: "destructive" });
      return;
    }

    if (settings?.consent_mode === "manual" || settings?.consent_mode === "semi_auto") {
      setPreviewJob(job);
      setConsentOpen(true);
      return;
    }

    // Full auto — run consent engine silently
    const todayCount = getTodayCount(logs);
    const result = checkConsent(settings, job, todayCount);
    if (!result.allowed) {
      logAttempt(job, primaryResume, result.status, result.reason);
      toast({ title: "Application blocked", description: result.reason, variant: "destructive" });
    } else {
      setPreviewJob(job);
      setConsentOpen(true);
    }
  }

  async function handleConfirmApply() {
    const job = previewJob;
    const primaryResume = resumes.find((r) => r.is_primary) || resumes[0];
    setConsentOpen(false);
    setProcessing(job.id);

    const coverLetterResult = await base44.integrations.Core.InvokeLLM({
      prompt: `Write a professional cover letter for: ${job.title} at ${job.company}. 
Candidate skills: ${(primaryResume?.skills || []).join(", ")}.
Experience: ${primaryResume?.experience_years || 0} years.
Keep it to 3 paragraphs, professional and enthusiastic.`,
    });

    const application = await base44.entities.Application.create({
      job_id: job.id,
      resume_id: primaryResume?.id || "",
      job_title: job.title,
      company: job.company,
      status: "Applied",
      applied_date: new Date().toISOString().split("T")[0],
      cover_letter: coverLetterResult,
      match_score: job.match_score || 0,
    });

    await logAttempt(job, primaryResume, "success", null, application.id);
    setProcessing(null);
    setPreviewJob(null);
    toast({ title: "Application submitted!", description: `Successfully applied to ${job.title} at ${job.company}` });
  }

  async function logAttempt(job, resume, status, reason, applicationId = null) {
    const logEntry = await base44.entities.AutoApplyLog.create({
      job_title: job.title,
      company: job.company,
      job_id: job.id,
      application_id: applicationId || "",
      resume_title: resume?.title || "",
      match_score: job.match_score || 0,
      consent_mode: settings?.consent_mode || "manual",
      status,
      block_reason: reason || "",
      fields_filled: status === "success" ? ["Full Name", "Email", "Phone", "Resume", "Cover Letter"] : [],
      applied_at: new Date().toISOString(),
    });
    setLogs((prev) => [logEntry, ...prev]);
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  const primaryResume = resumes.find((r) => r.is_primary) || resumes[0];
  const todayCount = getTodayCount(logs);
  const maxPerDay = settings?.max_applications_per_day || 10;

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto space-y-8">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-heading font-bold text-foreground flex items-center gap-3">
            <ShieldCheck className="w-8 h-8 text-primary" /> Auto-Apply Engine
          </h1>
          <p className="text-muted-foreground mt-1">Consent-driven automation. You stay in control at every step.</p>
        </div>
        <div className="flex items-center gap-4 bg-card border border-border rounded-xl px-5 py-3">
          <div className="text-center">
            <p className="text-2xl font-heading font-bold text-foreground">{todayCount}</p>
            <p className="text-xs text-muted-foreground">Today</p>
          </div>
          <div className="w-px h-8 bg-border" />
          <div className="text-center">
            <p className="text-2xl font-heading font-bold text-foreground">{maxPerDay - todayCount}</p>
            <p className="text-xs text-muted-foreground">Remaining</p>
          </div>
          <div className="w-px h-8 bg-border" />
          <div className="text-center">
            <p className="text-2xl font-heading font-bold text-foreground">{logs.filter((l) => l.status === "success").length}</p>
            <p className="text-xs text-muted-foreground">Total Applied</p>
          </div>
        </div>
      </motion.div>

      <Tabs defaultValue="engine">
        <TabsList className="grid w-full max-w-md grid-cols-3">
          <TabsTrigger value="engine" className="gap-2"><Sparkles className="w-4 h-4" /> Apply</TabsTrigger>
          <TabsTrigger value="settings" className="gap-2"><Settings className="w-4 h-4" /> Settings</TabsTrigger>
          <TabsTrigger value="audit" className="gap-2"><ClipboardList className="w-4 h-4" /> Audit Log</TabsTrigger>
        </TabsList>

        {/* APPLY TAB */}
        <TabsContent value="engine" className="mt-6 space-y-6">
          <div className="bg-card border border-border rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-heading font-semibold text-foreground">Smart Apply Queue</h3>
                <p className="text-sm text-muted-foreground">Jobs ranked by AI match score. Consent engine enforces your rules.</p>
              </div>
              <div className="flex items-center gap-2">
                <Switch
                  checked={settings?.auto_apply_enabled || false}
                  onCheckedChange={(v) => setSettings((prev) => ({ ...prev, auto_apply_enabled: v }))}
                  id="master-switch"
                />
                <Label htmlFor="master-switch" className="text-sm font-medium">
                  {settings?.auto_apply_enabled ? "Enabled" : "Disabled"}
                </Label>
              </div>
            </div>

            {!settings?.auto_apply_enabled ? (
              <div className="text-center py-10 border-2 border-dashed border-border rounded-xl">
                <Bot className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
                <p className="font-medium text-foreground">Auto-Apply is disabled</p>
                <p className="text-sm text-muted-foreground mt-1">Enable the master switch to start the engine.</p>
              </div>
            ) : jobs.length === 0 ? (
              <div className="text-center py-10">
                <p className="text-muted-foreground text-sm">No jobs found. Go to Job Matching to find opportunities.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {jobs.map((job) => {
                  const consentResult = checkConsent(settings, job, todayCount);
                  const isProcessing = processing === job.id;
                  return (
                    <div key={job.id} className="flex items-center justify-between p-4 rounded-xl bg-secondary/40 hover:bg-secondary/60 transition-colors">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="font-medium text-sm text-foreground">{job.title}</p>
                          {job.match_score && (
                            <span className={`text-xs font-bold ${job.match_score >= 70 ? "text-emerald-600" : "text-amber-600"}`}>
                              {job.match_score}%
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground">{job.company} {job.location ? `• ${job.location}` : ""}</p>
                        {!consentResult.allowed && (
                          <p className="text-xs text-destructive mt-0.5">⚠ {consentResult.reason}</p>
                        )}
                      </div>
                      <Button
                        size="sm"
                        variant={consentResult.allowed ? "default" : "outline"}
                        disabled={isProcessing}
                        onClick={() => handleSmartApply(job)}
                        className="ml-4 gap-2 shrink-0"
                      >
                        {isProcessing ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                        {isProcessing ? "Processing..." : settings?.consent_mode === "full_auto" && consentResult.allowed ? "Auto Apply" : "Apply"}
                      </Button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </TabsContent>

        {/* SETTINGS TAB */}
        <TabsContent value="settings" className="mt-6 space-y-6">
          {/* Consent Mode */}
          <div className="bg-card border border-border rounded-xl p-6">
            <h3 className="font-heading font-semibold text-foreground mb-2">Consent Mode</h3>
            <p className="text-sm text-muted-foreground mb-5">Choose how much automation you want. You can always change this.</p>
            <ConsentModeCard
              selected={settings?.consent_mode}
              onSelect={(mode) => setSettings((prev) => ({ ...prev, consent_mode: mode }))}
            />
          </div>

          {/* Thresholds */}
          <div className="bg-card border border-border rounded-xl p-6 space-y-6">
            <h3 className="font-heading font-semibold text-foreground">Automation Rules</h3>

            <div>
              <Label className="text-sm font-medium">Minimum Match Score: <span className="text-primary font-bold">{settings?.min_match_score || 70}%</span></Label>
              <p className="text-xs text-muted-foreground mb-3">Only apply to jobs scoring above this threshold</p>
              <Slider
                value={[settings?.min_match_score || 70]}
                onValueChange={([val]) => setSettings((prev) => ({ ...prev, min_match_score: val }))}
                min={0} max={100} step={5}
                className="w-full max-w-sm"
              />
            </div>

            <div>
              <Label className="text-sm font-medium">Max Applications Per Day: <span className="text-primary font-bold">{settings?.max_applications_per_day || 10}</span></Label>
              <p className="text-xs text-muted-foreground mb-3">Rate limit to stay ethical and professional</p>
              <Slider
                value={[settings?.max_applications_per_day || 10]}
                onValueChange={([val]) => setSettings((prev) => ({ ...prev, max_applications_per_day: val }))}
                min={1} max={25} step={1}
                className="w-full max-w-sm"
              />
            </div>
          </div>

          {/* Preferences */}
          <div className="bg-card border border-border rounded-xl p-6 space-y-5">
            <h3 className="font-heading font-semibold text-foreground">Preferences & Filters</h3>

            {[
              { field: "preferred_roles", label: "Preferred Roles", placeholder: "e.g. Frontend Developer", input: roleInput, setInput: setRoleInput },
              { field: "preferred_locations", label: "Preferred Locations", placeholder: "e.g. Remote, New York", input: locationInput, setInput: setLocationInput },
              { field: "company_blacklist", label: "Company Blacklist", placeholder: "Companies to avoid", input: blacklistInput, setInput: setBlacklistInput },
              { field: "company_whitelist", label: "Company Whitelist", placeholder: "Priority companies", input: whitelistInput, setInput: setWhitelistInput },
            ].map(({ field, label, placeholder, input, setInput }) => (
              <div key={field}>
                <Label className="text-sm font-medium">{label}</Label>
                <div className="flex gap-2 mt-2 mb-2">
                  <Input
                    placeholder={placeholder}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && addTag(field, input, setInput)}
                    className="flex-1 h-9"
                  />
                  <Button size="sm" variant="outline" onClick={() => addTag(field, input, setInput)}>
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {(settings?.[field] || []).map((tag, i) => (
                    <span key={i} className="flex items-center gap-1 bg-primary/10 text-primary text-xs px-3 py-1 rounded-full">
                      {tag}
                      <button onClick={() => removeTag(field, i)}><X className="w-3 h-3" /></button>
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <Button onClick={saveSettings} disabled={saving} className="gap-2">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
            {saving ? "Saving..." : "Save Settings"}
          </Button>
        </TabsContent>

        {/* AUDIT TAB */}
        <TabsContent value="audit" className="mt-6">
          <div className="bg-card border border-border rounded-xl p-6">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="font-heading font-semibold text-foreground">Audit Trail</h3>
                <p className="text-sm text-muted-foreground">Full transparency log of every auto-apply attempt</p>
              </div>
              <div className="flex gap-4 text-center">
                <div>
                  <p className="text-lg font-bold text-emerald-600">{logs.filter((l) => l.status === "success").length}</p>
                  <p className="text-xs text-muted-foreground">Applied</p>
                </div>
                <div>
                  <p className="text-lg font-bold text-destructive">{logs.filter((l) => l.status.startsWith("blocked")).length}</p>
                  <p className="text-xs text-muted-foreground">Blocked</p>
                </div>
                <div>
                  <p className="text-lg font-bold text-muted-foreground">{logs.filter((l) => l.status === "cancelled").length}</p>
                  <p className="text-xs text-muted-foreground">Cancelled</p>
                </div>
              </div>
            </div>
            <AuditLog logs={logs} />
          </div>
        </TabsContent>
      </Tabs>

      <ConsentModal
        job={previewJob}
        resume={primaryResume}
        open={consentOpen}
        onConfirm={handleConfirmApply}
        onCancel={() => { setConsentOpen(false); setPreviewJob(null); }}
      />
    </div>
  );
}