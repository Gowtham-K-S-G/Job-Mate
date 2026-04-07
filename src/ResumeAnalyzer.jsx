import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { motion } from "framer-motion";
import ResumeUploader from "../components/resume/ResumeUploader";
import ResumeCard from "../components/resume/ResumeCard";
import ResumeDetail from "../components/resume/ResumeDetail";

export default function ResumeAnalyzer() {
  const [resumes, setResumes] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const data = await base44.entities.Resume.list("-created_date", 20);
      setResumes(data);
      if (data.length > 0) setSelected(data[0]);
      setLoading(false);
    }
    load();
  }, []);

  function handleUploadComplete(newResume) {
    setResumes((prev) => [newResume, ...prev]);
    setSelected(newResume);
  }

  async function handleDelete(id) {
    await base44.entities.Resume.delete(id);
    setResumes((prev) => prev.filter((r) => r.id !== id));
    if (selected?.id === id) setSelected(null);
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
        <h1 className="text-3xl font-heading font-bold text-foreground">Resume Intelligence</h1>
        <p className="text-muted-foreground mt-1">Upload, analyze, and optimize your resume with AI.</p>
      </motion.div>

      <ResumeUploader onUploadComplete={handleUploadComplete} />

      {resumes.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="space-y-3">
            <h3 className="text-sm font-heading font-semibold text-muted-foreground uppercase tracking-wider">
              Your Resumes ({resumes.length})
            </h3>
            {resumes.map((r) => (
              <ResumeCard
                key={r.id}
                resume={r}
                selected={selected?.id === r.id}
                onSelect={setSelected}
                onDelete={handleDelete}
              />
            ))}
          </div>
          <div className="lg:col-span-2">
            <ResumeDetail resume={selected} />
          </div>
        </div>
      )}
    </div>
  );
}