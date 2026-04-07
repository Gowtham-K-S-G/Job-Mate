/**
 * Consent Enforcement Layer
 * This is the middleware that decides whether auto-apply is allowed for a given job.
 * Returns { allowed: boolean, reason: string | null }
 */
export function checkConsent(settings, job, todayLogCount) {
  if (!settings) {
    return { allowed: false, reason: "No auto-apply settings configured", status: "blocked_consent" };
  }

  if (!settings.auto_apply_enabled) {
    return { allowed: false, reason: "Auto-apply is disabled", status: "blocked_consent" };
  }

  // Rate limit check
  const maxPerDay = settings.max_applications_per_day || 10;
  if (todayLogCount >= maxPerDay) {
    return {
      allowed: false,
      reason: `Daily limit of ${maxPerDay} applications reached`,
      status: "blocked_rate_limit",
    };
  }

  // Match score threshold
  const threshold = settings.min_match_score || 70;
  if (job.match_score && job.match_score < threshold) {
    return {
      allowed: false,
      reason: `Match score ${job.match_score}% is below threshold of ${threshold}%`,
      status: "blocked_score",
    };
  }

  // Company blacklist
  const blacklist = (settings.company_blacklist || []).map((c) => c.toLowerCase());
  if (blacklist.length > 0 && blacklist.includes((job.company || "").toLowerCase())) {
    return {
      allowed: false,
      reason: `${job.company} is on your company blacklist`,
      status: "blocked_blacklist",
    };
  }

  // Location check
  const locations = (settings.preferred_locations || []).map((l) => l.toLowerCase());
  if (locations.length > 0 && job.location) {
    const jobLoc = job.location.toLowerCase();
    const locationMatch = locations.some((l) => jobLoc.includes(l) || l.includes(jobLoc));
    if (!locationMatch) {
      return {
        allowed: false,
        reason: `Location "${job.location}" not in your preferred locations`,
        status: "blocked_consent",
      };
    }
  }

  // Role check
  const roles = (settings.preferred_roles || []).map((r) => r.toLowerCase());
  if (roles.length > 0 && job.title) {
    const jobTitle = job.title.toLowerCase();
    const roleMatch = roles.some((r) => jobTitle.includes(r) || r.includes(jobTitle));
    if (!roleMatch) {
      return {
        allowed: false,
        reason: `"${job.title}" doesn't match your preferred roles`,
        status: "blocked_consent",
      };
    }
  }

  return { allowed: true, reason: null, status: "success" };
}

/**
 * Get today's application log count
 */
export function getTodayCount(logs = []) {
  const today = new Date().toDateString();
  return logs.filter((l) => {
    if (!l.applied_at) return false;
    return new Date(l.applied_at).toDateString() === today && l.status === "success";
  }).length;
}