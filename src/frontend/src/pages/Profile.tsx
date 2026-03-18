import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Loader2, User } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useGetUserProfile, useSaveUserProfile } from "../hooks/useQueries";

export function Profile() {
  const { data: profile, isLoading } = useGetUserProfile();
  const saveProfile = useSaveUserProfile();
  const { identity, clear } = useInternetIdentity();
  const [name, setName] = useState("");

  useEffect(() => {
    if (profile?.name) setName(profile.name);
  }, [profile]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    try {
      await saveProfile.mutateAsync({ name });
      toast.success("Profile saved!");
    } catch {
      toast.error("Failed to save profile");
    }
  }

  const principal = identity?.getPrincipal().toString() ?? "";
  const initials = name
    ? name
        .split(" ")
        .map((p) => p[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "U";

  return (
    <div
      className="max-w-2xl mx-auto px-4 md:px-6 py-8"
      data-ocid="profile.section"
    >
      <h2 className="text-xl font-bold text-foreground mb-6">Profile</h2>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-card border border-border rounded-xl shadow-xs p-6"
        data-ocid="profile.card"
      >
        {/* Avatar */}
        <div className="flex flex-col items-center mb-6">
          <div className="w-20 h-20 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-2xl font-bold mb-3">
            {initials}
          </div>
          {principal && (
            <p className="text-xs text-muted-foreground font-mono text-center max-w-full truncate px-4">
              {principal.slice(0, 24)}…
            </p>
          )}
        </div>

        {isLoading ? (
          <div className="space-y-3" data-ocid="profile.loading_state">
            <Skeleton className="h-8 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        ) : (
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <Label htmlFor="profile-name" className="text-sm font-medium">
                Display Name
              </Label>
              <Input
                id="profile-name"
                placeholder="Your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1"
                data-ocid="profile.input"
              />
            </div>
            <Button
              type="submit"
              disabled={saveProfile.isPending}
              className="w-full"
              data-ocid="profile.save_button"
            >
              {saveProfile.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                "Save Profile"
              )}
            </Button>
          </form>
        )}
      </motion.div>

      {/* Account section */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="bg-card border border-border rounded-xl shadow-xs p-6 mt-4"
      >
        <h3 className="font-semibold text-sm text-foreground mb-3 flex items-center gap-2">
          <User className="w-4 h-4" /> Account
        </h3>
        <Button
          variant="outline"
          className="w-full text-destructive hover:text-destructive hover:bg-destructive/5 border-destructive/30"
          onClick={clear}
          data-ocid="profile.delete_button"
        >
          Sign out
        </Button>
      </motion.div>
    </div>
  );
}
