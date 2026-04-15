import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AppHeader } from "@/components/AppHeader";
import { useAuth } from "@/contexts/AuthContext";
import { POSES } from "@/data/poses";
import { toast } from "@/components/ui/use-toast";
import { CalendarDays, Mail, UserRound } from "lucide-react";

const Profile = () => {
  const { user, updateProfile } = useAuth();
  const [name, setName] = useState(user?.displayName ?? "");

  if (!user) return null;

  const joined = new Date(user.joinedAt);

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({ displayName: name });
    toast({ title: "Profile updated", description: "Your display name was saved." });
  };

  return (
    <div className="min-h-screen bg-background">
      <AppHeader />
      <main className="max-w-4xl mx-auto p-6 space-y-8">
        <div className="space-y-1">
          <h1 className="text-3xl font-semibold tracking-tight">Profile</h1>
          <p className="text-muted-foreground">
            Manage how Posepal greets you and review what&apos;s in your practice library.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card className="p-6 space-y-4">
            <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <UserRound className="h-4 w-4" />
              Your account
            </div>
            <form onSubmit={save} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="profile-name">Display name</Label>
                <Input
                  id="profile-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={user.displayName}
                />
              </div>
              <div className="flex items-start gap-2 text-sm text-muted-foreground">
                <Mail className="h-4 w-4 mt-0.5 shrink-0" />
                <span className="break-all">{user.email}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <CalendarDays className="h-4 w-4 shrink-0" />
                <span>
                  Practicing with Posepal since{" "}
                  <span className="text-foreground font-medium">
                    {joined.toLocaleDateString(undefined, {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </span>
                </span>
              </div>
              <Button type="submit">Save changes</Button>
            </form>
          </Card>

          <Card className="p-6 space-y-4">
            <h2 className="font-semibold">Pose library</h2>
            <p className="text-sm text-muted-foreground">
              {POSES.length} guided poses with live feedback on the Practice tab.
            </p>
            <ul className="text-sm space-y-2 max-h-64 overflow-y-auto pr-1">
              {POSES.map((p) => (
                <li
                  key={p.id}
                  className="flex flex-col rounded-md border border-border/60 px-3 py-2 bg-muted/30"
                >
                  <span className="font-medium">{p.name}</span>
                  <span className="text-xs text-muted-foreground">{p.sanskrit}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default Profile;
