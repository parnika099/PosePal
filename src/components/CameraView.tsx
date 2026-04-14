
import React, { useRef, useEffect, useState } from 'react';
import * as tf from '@tensorflow/tfjs';
import * as poseDetection from '@tensorflow-models/pose-detection';
import { Camera, CameraOff } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/use-toast';

interface CameraViewProps {
  className?: string;
}

export const CameraView: React.FC<CameraViewProps> = ({ className }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasPermission, setHasPermission] = useState(false);
  const [isCameraOn, setIsCameraOn] = useState(false);

  useEffect(() => {
    initializeCamera();
  }, []);

  const initializeCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user' },
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;
        setHasPermission(true);
        setIsCameraOn(true);
        await initializePoseDetection();
      }
    } catch (error) {
      console.error('Error accessing camera:', error);
      toast({
        title: "Camera Access Error",
        description: "Please enable camera access to use pose detection",
        variant: "destructive",
      });
      setHasPermission(false);
    }
  };

  const toggleCamera = async () => {
    if (isCameraOn) {
      // Turn off camera
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      }
      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }
      setIsCameraOn(false);
    } else {
      // Turn on camera
      await initializeCamera();
    }
  };

  const initializePoseDetection = async () => {
    try {
      await tf.ready();
      const detector = await poseDetection.createDetector(
        poseDetection.SupportedModels.MoveNet,
        { modelType: poseDetection.movenet.modelType.SINGLEPOSE_LIGHTNING }
      );
      
      setIsLoading(false);
      startPoseDetection(detector);
    } catch (error) {
      console.error('Error initializing pose detection:', error);
      toast({
        title: "Model Loading Error",
        description: "Failed to initialize pose detection",
        variant: "destructive",
      });
    }
  };

  const startPoseDetection = async (detector: poseDetection.PoseDetector) => {
    const detectPose = async () => {
      if (videoRef.current && canvasRef.current) {
        const video = videoRef.current;
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');

        if (video.readyState === 4 && ctx) {
          const poses = await detector.estimatePoses(video);
          
          // Clear canvas
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          
          // Set canvas to vertical aspect ratio
          const videoAspectRatio = video.videoWidth / video.videoHeight;
          let drawWidth = canvas.width;
          let drawHeight = canvas.width / videoAspectRatio;
          
          // If calculated height is larger than canvas height, adjust dimensions
          if (drawHeight > canvas.height) {
            drawHeight = canvas.height;
            drawWidth = drawHeight * videoAspectRatio;
          }
          
          // Calculate centered position
          const offsetX = (canvas.width - drawWidth) / 2;
          const offsetY = (canvas.height - drawHeight) / 2;
          
          // Draw video frame vertically oriented
          ctx.drawImage(video, offsetX, offsetY, drawWidth, drawHeight);

          // Draw pose keypoints with scaled coordinates
          if (poses.length > 0) {
            const pose = poses[0];
            // Scale keypoints to match the rendered video size
            const scaledPose = scalePoseToCanvas(pose, drawWidth, drawHeight, offsetX, offsetY);
            drawPose(ctx, scaledPose);
          }
        }
      }
      requestAnimationFrame(() => detectPose());
    };

    detectPose();
  };

  // Scale pose coordinates to match the rendered video dimensions on canvas
  const scalePoseToCanvas = (
    pose: poseDetection.Pose, 
    drawWidth: number, 
    drawHeight: number, 
    offsetX: number, 
    offsetY: number
  ): poseDetection.Pose => {
    const scaledPose = { ...pose };
    
    scaledPose.keypoints = pose.keypoints.map(keypoint => {
      // Calculate scale factors
      const scaleX = drawWidth / (videoRef.current?.videoWidth || 1);
      const scaleY = drawHeight / (videoRef.current?.videoHeight || 1);
      
      return {
        ...keypoint,
        x: keypoint.x * scaleX + offsetX,
        y: keypoint.y * scaleY + offsetY
      };
    });
    
    return scaledPose;
  };

  const validateTreePose = (pose: poseDetection.Pose): { valid: boolean; issues: string[] } => {
    const issues: string[] = [];
    let valid = true;

    // Example validation rules for tree pose
    const leftHip = pose.keypoints.find(kp => kp.name === 'left_hip');
    const rightHip = pose.keypoints.find(kp => kp.name === 'right_hip');
    const leftKnee = pose.keypoints.find(kp => kp.name === 'left_knee');
    const rightKnee = pose.keypoints.find(kp => kp.name === 'right_knee');

    if (leftHip && rightHip) {
      const hipDiff = Math.abs(leftHip.y - rightHip.y);
      if (hipDiff > 30) {
        issues.push('Hips are not level');
        valid = false;
      }
    }

    if (leftKnee && rightKnee) {
      const kneeDiff = Math.abs(leftKnee.y - rightKnee.y);
      if (kneeDiff < 30) {
        issues.push('Raised foot should be higher');
        valid = false;
      }
    }

    return { valid, issues };
  };

  const drawPose = (ctx: CanvasRenderingContext2D, pose: poseDetection.Pose) => {
    const poseValidation = validateTreePose(pose);
    const pointColor = poseValidation.valid ? '#8CA896' : '#ea384c';
    
    // Draw keypoints
    pose.keypoints.forEach((keypoint) => {
      if (keypoint.score && keypoint.score > 0.3) {
        // Draw a larger point with outline for better visibility
        ctx.beginPath();
        ctx.arc(keypoint.x, keypoint.y, 8, 0, 2 * Math.PI);
        ctx.fillStyle = pointColor;
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = 'white';
        ctx.stroke();
      }
    });

    // Draw connections
    const connections = [
      ['left_shoulder', 'right_shoulder'],
      ['left_shoulder', 'left_elbow'],
      ['right_shoulder', 'right_elbow'],
      ['left_elbow', 'left_wrist'],
      ['right_elbow', 'right_wrist'],
      ['left_shoulder', 'left_hip'],
      ['right_shoulder', 'right_hip'],
      ['left_hip', 'right_hip'],
      ['left_hip', 'left_knee'],
      ['right_hip', 'right_knee'],
      ['left_knee', 'left_ankle'],
      ['right_knee', 'right_ankle'],
    ];

    connections.forEach(([first, second]) => {
      const firstPoint = pose.keypoints.find((kp) => kp.name === first);
      const secondPoint = pose.keypoints.find((kp) => kp.name === second);

      if (
        firstPoint &&
        secondPoint &&
        firstPoint.score &&
        secondPoint.score &&
        firstPoint.score > 0.3 &&
        secondPoint.score > 0.3
      ) {
        ctx.beginPath();
        ctx.moveTo(firstPoint.x, firstPoint.y);
        ctx.lineTo(secondPoint.x, secondPoint.y);
        ctx.strokeStyle = pointColor;
        ctx.lineWidth = 4;
        ctx.stroke();
      }
    });

    // Display feedback if pose is incorrect
    if (!poseValidation.valid) {
      ctx.font = '16px Montserrat';
      ctx.fillStyle = '#ea384c';
      poseValidation.issues.forEach((issue, index) => {
        ctx.fillText(issue, 10, 30 + (index * 25));
      });
    }
  };

  return (
    <div className={cn("relative w-full max-w-2xl mx-auto", className)}>
      {isLoading && isCameraOn && (
        <div className="absolute inset-0 flex items-center justify-center bg-background/80 backdrop-blur-sm z-50 animate-fade-in">
          <div className="text-center space-y-4">
            <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p className="text-sm text-muted-foreground">Initializing pose detection...</p>
          </div>
        </div>
      )}
      
      {!hasPermission && (
        <div className="absolute inset-0 flex items-center justify-center bg-background z-50 animate-fade-in">
          <div className="text-center space-y-4">
            <Camera className="w-12 h-12 mx-auto text-primary" />
            <h3 className="text-lg font-semibold">Camera Access Required</h3>
            <p className="text-sm text-muted-foreground max-w-md">
              Please enable camera access to use pose detection features
            </p>
            <Button onClick={initializeCamera} className="mt-4">
              Enable Camera
            </Button>
          </div>
        </div>
      )}

      <div className="relative aspect-video rounded-lg overflow-hidden shadow-lg">
        <video
          ref={videoRef}
          className="absolute inset-0 w-full h-full object-cover"
          autoPlay
          playsInline
          muted
        />
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full"
          width={640}
          height={480}
        />
        {hasPermission && (
          <div className="absolute top-4 right-4">
            <Button 
              variant="secondary" 
              size="icon"
              onClick={toggleCamera}
              className="bg-background/80 backdrop-blur-sm hover:bg-background/90"
            >
              {isCameraOn ? <CameraOff className="h-4 w-4" /> : <Camera className="h-4 w-4" />}
            </Button>
          </div>
        )}
        {!isCameraOn && hasPermission && (
          <div className="absolute inset-0 flex items-center justify-center bg-background/90 backdrop-blur-sm">
            <div className="text-center space-y-4">
              <CameraOff className="w-12 h-12 mx-auto text-muted-foreground" />
              <p className="text-lg font-medium">Camera is turned off</p>
              <Button onClick={toggleCamera} variant="outline" className="mt-2">
                <Camera className="mr-2 h-4 w-4" />
                Turn On Camera
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
