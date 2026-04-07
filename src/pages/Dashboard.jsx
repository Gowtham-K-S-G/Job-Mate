import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { FileText, Target, Send, MessageSquare, TrendingUp, Sparkles, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import StatsCard from "../components/dashboard/StatsCard";
import RecentApplications from "../components/dashboard/RecentApplications";
import MatchScoreRing from "../components/dashboard/MatchScoreRing";
import AdminProfileCard from "../components/dashboard/AdminProfileCard";
import { useAuth } from '@/lib/AuthContext';

export default function Dashboard() {
  const { appPublicSettings, user } = useAuth();
  const [resumes, setResumes] = useState([]);
  const [applications, setApplications] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      const [resumeData, appData, jobData] = await Promise.all([
        base44.entities.Resume.list("-created_date", 10),
        base44.entities.Application.list("-created_date", 20),
        base44.entities.Job.list("-match_score", 5),
      ]);
      setResumes(resumeData);
      setApplications(appData);
      setJobs(jobData);
      setLoading(false);
    }
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  const primaryResume = resumes.find((r) => r.is_primary) || resumes[0];
  const appliedCount = applications.filter((a) => a.status === "Applied").length;
  const interviewCount = applications.filter((a) => a.status === "Interview").length;
  const avgScore = primaryResume?.ats_score || 0;

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto space-y-8">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row md:items-center justify-between gap-4"
      >
        <div>
          <h1 className="text-3xl font-heading font-bold text-foreground">
            Welcome back{user?.full_name ? `, ${user.full_name.split(" ")[0]}` : ""} 👋
          </h1>
          <p className="text-muted-foreground mt-1">Here's your career intelligence overview.</p>
        </div>
        <div className="flex gap-3">
          <Link to="/resume">
            <Button variant="outline" className="gap-2">
              <FileText className="w-4 h-4" /> Upload Resume
            </Button>
          </Link>
          <Link to="/jobs">
            <Button className="gap-2">
              <Sparkles className="w-4 h-4" /> Find Jobs
            </Button>
          </Link>
        </div>
      </motion.div>

      {user?.role === 'admin' && (
        <AdminProfileCard user={user} appPublicSettings={appPublicSettings} />
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard icon={FileText} label="Resumes" value={resumes.length} subtitle="uploaded" color="primary" delay={0} />
        <StatsCard icon={Send} label="Applied" value={appliedCount} subtitle="applications sent" color="accent" delay={0.1} />
        <StatsCard icon={MessageSquare} label="Interviews" value={interviewCount} subtitle="scheduled" color="success" delay={0.2} />
        <StatsCard icon={TrendingUp} label="ATS Score" value={avgScore > 0 ? `${avgScore}%` : "—"} subtitle="latest resume" color="warning" delay={0.3} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <RecentApplications applications={applications} />
        </div>

        <div className="space-y-6">
          {primaryResume && primaryResume.ats_score > 0 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3 }}
              className="bg-card border border-border rounded-xl p-6 flex flex-col items-center"
            >
              <h3 className="font-heading font-semibold text-foreground mb-4">Your ATS Score</h3>
              <MatchScoreRing score={primaryResume.ats_score} size={140} label="ATS Compatibility" />
              <Link to="/resume" className="mt-4 text-sm text-primary font-medium hover:underline flex items-center gap-1">
                Improve Score <ArrowRight className="w-3 h-3" />
              </Link>
            </motion.div>
          )}

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4 }}
            className="bg-card border border-border rounded-xl p-6"
          >
            <h3 className="font-heading font-semibold text-foreground mb-4">Quick Actions</h3>
            <div className="space-y-2">
              <Link to="/resume" className="flex items-center gap-3 p-3 rounded-lg hover:bg-secondary transition-colors">
                <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
                  <FileText className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">Analyze Resume</p>
                  <p className="text-xs text-muted-foreground">Get ATS score & insights</p>
                </div>
              </Link>
              <Link to="/jobs" className="flex items-center gap-3 p-3 rounded-lg hover:bg-secondary transition-colors">
                <div className="w-9 h-9 rounded-lg bg-accent/10 flex items-center justify-center">
                  <Target className="w-4 h-4 text-accent" />
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">Match Jobs</p>
                  <p className="text-xs text-muted-foreground">AI-powered recommendations</p>
                </div>
              </Link>
              <Link to="/interview" className="flex items-center gap-3 p-3 rounded-lg hover:bg-secondary transition-colors">
                <div className="w-9 h-9 rounded-lg bg-emerald-500/10 flex items-center justify-center">
                  <MessageSquare className="w-4 h-4 text-emerald-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">Interview Prep</p>
                  <p className="text-xs text-muted-foreground">Practice with AI coach</p>
                </div>
              </Link>
            </div>
          </motion.div>

          {jobs.length > 0 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.5 }}
              className="bg-card border border-border rounded-xl p-6"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-heading font-semibold text-foreground">Top Matches</h3>
                <Link to="/jobs" className="text-xs text-primary font-medium hover:underline">See all</Link>
              </div>
              <div className="space-y-3">
                {jobs.slice(0, 3).map((job) => (
                  <div key={job.id} className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-foreground">{job.title}</p>
                      <p className="text-xs text-muted-foreground">{job.company}</p>
                    </div>
                    {job.match_score && (
                      <span className="text-xs font-bold text-primary">{job.match_score}%</span>
                    )}
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
