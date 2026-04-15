import { useState } from "react";
import { CameraView } from "@/components/CameraView";
import { PoseGuide } from "@/components/PoseGuide";
import { AppHeader } from "@/components/AppHeader";
import { useAuth } from "@/contexts/AuthContext";
import { DEFAULT_POSE_ID, type PoseId } from "@/data/poses";

const Index = () => {
  const { user } = useAuth();
  const [poseId, setPoseId] = useState<PoseId>(DEFAULT_POSE_ID);

  return (
    <div className="min-h-screen bg-background">
      <AppHeader />
      <div className="p-6 pb-16">
        <div className="max-w-4xl mx-auto space-y-8">
          <header className="text-center space-y-4 animate-fade-in">
            <div className="inline-flex items-center justify-center px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium">
              Real-time Pose Detection
            </div>
            <h1 className="text-4xl font-semibold tracking-tight">
              Perfect Your Yoga Practice
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Hi{user ? `, ${user.displayName}` : ""}—get instant feedback on your poses with
              on-device pose detection.
            </p>
          </header>

          <main className="space-y-8">
            <div className="animate-slide-up">
              <CameraView className="shadow-xl" selectedPoseId={poseId} />
            </div>
            <div className="animate-fade-in">
              <PoseGuide selectedPoseId={poseId} onPoseChange={setPoseId} />
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};

export default Index;
