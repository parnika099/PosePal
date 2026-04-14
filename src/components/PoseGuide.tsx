
import React from 'react';
import { Card } from '@/components/ui/card';

export const PoseGuide = () => {
  return (
    <Card className="p-6 space-y-6">
      <div className="flex flex-col md:flex-row gap-6 items-start">
        <img 
          src="/lovable-uploads/d8e45e92-d717-4000-887a-f31dceec369f.png"
          alt="Tree Pose Reference"
          className="w-full md:w-48 h-auto rounded-lg"
        />
        <div className="space-y-4">
          <h3 className="text-xl font-semibold">Tree Pose (Vrksasana)</h3>
          <ol className="space-y-3 list-decimal list-inside text-muted-foreground">
            <li>Start by standing straight with your feet together</li>
            <li>Shift your weight onto your left foot</li>
            <li>Bend your right knee and place your right foot against your left inner thigh or calf (avoid the knee)</li>
            <li>Once balanced, bring your palms together in front of your chest</li>
            <li>Extend your arms overhead, keeping your shoulders relaxed</li>
            <li>Fix your gaze on a steady point in front of you</li>
            <li>Hold the pose for 30 seconds to 1 minute</li>
            <li>Release and repeat on the other side</li>
          </ol>
          <div className="mt-4 text-sm">
            <p className="font-medium">Key Alignment Points:</p>
            <ul className="list-disc list-inside text-muted-foreground mt-2">
              <li>Keep your standing leg straight but not locked</li>
              <li>Stack your hips evenly</li>
              <li>Keep your spine long and shoulders relaxed</li>
              <li>Engage your core for better balance</li>
            </ul>
          </div>
        </div>
      </div>
    </Card>
  );
};
