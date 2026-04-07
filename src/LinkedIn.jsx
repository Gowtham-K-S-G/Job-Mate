import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { motion } from "framer-motion";
import { Linkedin, UserPlus, RefreshCw } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import LinkedInImporter from "../components/linkedin/LinkedInImporter";
import LinkedInProfileCard from "../components/linkedin/LinkedInProfileCard";
import ConnectionRequestGenerator from "../components/linkedin/ConnectionRequestGenerator";
import ConnectionRequestList from "../components/linkedin/ConnectionRequestList";

export default function LinkedIn() {
  const [profile, setProfile] = useState(null);
  const [applications, setApplications] = useState([]);
  const [requests, setRequests] = useState([]);
  const [selectedApp, setSelectedApp] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const [profileData, appData, reqData] = await Promise.all([
        base44.entities.LinkedInProfile.list("-created_date", 1),
        base44.entities.Application.list("-created_date", 50),
        base44.entities.ConnectionRequest.list("-created_date", 50),
      ]);
      if (profileData.length > 0) setProfile(profileData[0]);
      setApplications(appData);
      setRequests(reqData);
      if (appData.length > 0) setSelectedApp(appData[0]);
      setLoading(false);
    }
    load();
  }, []);

  function handleRequestSaved(req) {
    setRequests((prev) => [req, ...prev]);
  }

  function handleRequestUpdate(id, status) {
    setRequests((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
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
        <h1 className="text-3xl font-heading font-bold text-foreground flex items-center gap-3">
          <Linkedin className="w-8 h-8 text-[#0A66C2]" /> LinkedIn Hub
        </h1>
        <p className="text-muted-foreground mt-1">Import your professional profile and send AI-crafted recruiter messages.</p>
      </motion.div>

      <Tabs defaultValue={profile ? "connect" : "profile"}>
        <TabsList className="grid w-full max-w-md grid-cols-2">
          <TabsTrigger value="profile" className="gap-2">
            <Linkedin className="w-4 h-4" /> My Profile
          </TabsTrigger>
          <TabsTrigger value="connect" className="gap-2">
            <UserPlus className="w-4 h-4" /> Connection Requests
          </TabsTrigger>
        </TabsList>

        {/* PROFILE TAB */}
        <TabsContent value="profile" className="mt-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-4">
              <LinkedInImporter onImported={(p) => setProfile(p)} />
              {profile && (
                <button
                  onClick={() => setProfile(null)}
                  className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1"
                >
                  <RefreshCw className="w-3 h-3" /> Re-import profile
                </button>
              )}
            </div>
            <div>
              {profile ? (
                <LinkedInProfileCard profile={profile} />
              ) : (
                <div className="bg-card border-2 border-dashed border-border rounded-xl p-12 text-center">
                  <Linkedin className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
                  <p className="text-muted-foreground text-sm">Import your profile to see it here</p>
                </div>
              )}
            </div>
          </div>
        </TabsContent>

        {/* CONNECTION REQUESTS TAB */}
        <TabsContent value="connect" className="mt-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-4">
              {applications.length > 0 && (
                <div>
                  <Label className="text-sm font-medium">Select Application</Label>
                  <Select
                    value={selectedApp?.id || ""}
                    onValueChange={(id) => setSelectedApp(applications.find((a) => a.id === id))}
                  >
                    <SelectTrigger className="mt-2">
                      <SelectValue placeholder="Choose an application..." />
                    </SelectTrigger>
                    <SelectContent>
                      {applications.map((app) => (
                        <SelectItem key={app.id} value={app.id}>
                          {app.job_title} — {app.company}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
              <ConnectionRequestGenerator
                application={selectedApp}
                linkedInProfile={profile}
                onSaved={handleRequestSaved}
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-heading font-semibold text-foreground">Saved Requests ({requests.length})</h3>
                <div className="flex gap-3 text-xs text-muted-foreground">
                  <span className="text-emerald-600 font-medium">{requests.filter((r) => r.status === "accepted").length} accepted</span>
                  <span className="text-blue-600 font-medium">{requests.filter((r) => r.status === "sent").length} sent</span>
                </div>
              </div>
              <ConnectionRequestList requests={requests} onUpdate={handleRequestUpdate} />
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}