import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { motion } from "framer-motion";
import { Send, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import ApplicationRow from "../components/applications/ApplicationRow";
import CoverLetterModal from "../components/applications/CoverLetterModal";

export default function Applications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [coverApp, setCoverApp] = useState(null);

  useEffect(() => {
    async function load() {
      const data = await base44.entities.Application.list("-created_date", 100);
      setApplications(data);
      setLoading(false);
    }
    load();
  }, []);

  async function handleStatusChange(id, status) {
    await base44.entities.Application.update(id, {
      status,
      ...(status === "Applied" ? { applied_date: new Date().toISOString().split("T")[0] } : {}),
    });
    setApplications((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status, ...(status === "Applied" ? { applied_date: new Date().toISOString().split("T")[0] } : {}) } : a))
    );
  }

  async function handleDelete(id) {
    await base44.entities.Application.delete(id);
    setApplications((prev) => prev.filter((a) => a.id !== id));
  }

  const filtered = filter === "all" ? applications : applications.filter((a) => a.status === filter);
  const statusCounts = applications.reduce((acc, a) => {
    acc[a.status] = (acc[a.status] || 0) + 1;
    return acc;
  }, {});

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto space-y-8">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-heading font-bold text-foreground">Applications</h1>
          <p className="text-muted-foreground mt-1">Track and manage all your job applications.</p>
        </div>
        <Select value={filter} onValueChange={setFilter}>
          <SelectTrigger className="w-48">
            <Filter className="w-4 h-4 mr-2" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All ({applications.length})</SelectItem>
            {Object.entries(statusCounts).map(([status, count]) => (
              <SelectItem key={status} value={status}>
                {status} ({count})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </motion.div>

      {/* Stats Bar */}
      <div className="flex flex-wrap gap-3">
        {["Draft", "Ready", "Applied", "Interview", "Offer", "Rejected"].map((status) => (
          <button
            key={status}
            onClick={() => setFilter(filter === status ? "all" : status)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              filter === status
                ? "bg-primary text-primary-foreground"
                : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
            }`}
          >
            {status} <span className="ml-1 opacity-70">{statusCounts[status] || 0}</span>
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-16">
          <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
            <Send className="w-8 h-8 text-primary" />
          </div>
          <h3 className="font-heading font-semibold text-foreground text-lg">No applications yet</h3>
          <p className="text-muted-foreground text-sm mt-1">Find jobs and start applying to track them here.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((app) => (
            <ApplicationRow
              key={app.id}
              app={app}
              onStatusChange={handleStatusChange}
              onDelete={handleDelete}
              onViewCover={setCoverApp}
            />
          ))}
        </div>
      )}

      <CoverLetterModal app={coverApp} open={!!coverApp} onClose={() => setCoverApp(null)} />
    </div>
  );
}