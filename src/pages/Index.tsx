
import { CameraView } from '@/components/CameraView';
import { PoseGuide } from '@/components/PoseGuide';

const Index = () => {
  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-4xl mx-auto space-y-8">
        <header className="text-center space-y-4 animate-fade-in">
          <div className="inline-flex items-center justify-center px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium">
            Real-time Pose Detection
          </div>
          <h1 className="text-4xl font-semibold tracking-tight">
            Perfect Your Yoga Practice
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Get instant feedback on your poses with AI-powered analysis
          </p>
        </header>

        <main className="space-y-8">
          <div className="animate-slide-up">
            <CameraView className="shadow-xl" />
          </div>
          <div className="animate-fade-in">
            <PoseGuide />
          </div>
        </main>
      </div>
    </div>
  );
};

export default Index;
