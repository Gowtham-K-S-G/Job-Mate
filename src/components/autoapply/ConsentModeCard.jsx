import { ShieldCheck, Zap, Bot } from "lucide-react";

const modes = [
  {
    key: "manual",
    icon: ShieldCheck,
    label: "Manual",
    badge: "Safest",
    badgeColor: "bg-emerald-500/10 text-emerald-600",
    description: "Every job requires your explicit approval before applying. Maximum control.",
  },
  {
    key: "semi_auto",
    icon: Zap,
    label: "Semi-Auto",
    badge: "Recommended",
    badgeColor: "bg-primary/10 text-primary",
    description: "Job Mate suggests matches and prepares applications. You confirm each one before it's sent.",
  },
  {
    key: "full_auto",
    icon: Bot,
    label: "Full Auto",
    badge: "Enterprise",
    badgeColor: "bg-accent/10 text-accent",
    description: "Applies automatically within your defined rules (score threshold, role, location, blacklist). All actions are logged.",
  },
];

export default function ConsentModeCard({ selected, onSelect }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {modes.map((mode) => {
        const isSelected = selected === mode.key;
        return (
          <button
            key={mode.key}
            onClick={() => onSelect(mode.key)}
            className={`text-left p-5 rounded-xl border-2 transition-all duration-200 ${
              isSelected
                ? "border-primary bg-primary/5 shadow-md shadow-primary/10"
                : "border-border bg-card hover:border-primary/40"
            }`}
          >
            <div className="flex items-center justify-between mb-3">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isSelected ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"}`}>
                <mode.icon className="w-5 h-5" />
              </div>
              <span className={`text-xs font-semibold px-2 py-1 rounded-full ${mode.badgeColor}`}>{mode.badge}</span>
            </div>
            <p className="font-heading font-semibold text-foreground">{mode.label}</p>
            <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{mode.description}</p>
          </button>
        );
      })}
    </div>
  );
}