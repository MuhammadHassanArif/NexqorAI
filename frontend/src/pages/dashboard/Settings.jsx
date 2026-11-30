import { useState } from "react";
import { ShieldCheck, User } from "lucide-react";
import { PageHeader } from "../../components/common/PageHeader";
import { ProfileForm } from "../../components/features/settings/ProfileForm";
import { PasswordForm } from "../../components/features/settings/PasswordForm";
import { usePageTitle } from "../../hooks/usePageTitle";
import { cn } from "../../utils/cn";

const SECTIONS = [
  { id: "profile", label: "Profile", icon: User },
  { id: "security", label: "Security", icon: ShieldCheck },
];

// On large screens the sections are a list on the left. On tablets and phones they are tabs above the form.
export function Settings() {
  usePageTitle("Settings | NexqorAI");
  const [section, setSection] = useState("profile");

  return (
    <div className="space-y-6">
      <PageHeader title="Settings" description="Manage your profile and keep your account safe." />

      <div className="grid gap-6 lg:grid-cols-[14rem_minmax(0,1fr)] lg:items-start">
        <nav aria-label="Settings sections" className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible">
          {SECTIONS.map((item) => {
            const Icon = item.icon;
            const isActive = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? "page" : undefined}
                onClick={() => setSection(item.id)}
                className={cn(
                  "flex shrink-0 items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium outline-offset-2 transition-colors focus-visible:outline-2 focus-visible:outline-primary-500",
                  isActive
                    ? "bg-primary-50 text-primary-700"
                    : "text-ink-soft hover:bg-primary-50/60 hover:text-ink",
                )}
              >
                <Icon className="size-5" aria-hidden="true" />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="min-w-0">{section === "profile" ? <ProfileForm /> : <PasswordForm />}</div>
      </div>
    </div>
  );
}