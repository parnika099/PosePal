import type { Pose } from "@tensorflow-models/pose-detection";
import type { PoseId } from "@/data/poses";

export interface PoseValidationResult {
  valid: boolean;
  issues: string[];
}

function kp(pose: Pose, name: string) {
  return pose.keypoints.find((k) => k.name === name);
}

function dist(
  a: { x: number; y: number } | undefined,
  b: { x: number; y: number } | undefined
): number {
  if (!a || !b) return 0;
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function ok(p?: { score?: number }): boolean {
  return !!p?.score && p.score > 0.3;
}

/** Rough torso length for normalizing thresholds in pixel space */
function torsoLen(pose: Pose): number {
  const ls = kp(pose, "left_shoulder");
  const lh = kp(pose, "left_hip");
  if (ok(ls) && ok(lh)) return Math.max(40, dist(ls, lh));
  const rs = kp(pose, "right_shoulder");
  const rh = kp(pose, "right_hip");
  if (ok(rs) && ok(rh)) return Math.max(40, dist(rs, rh));
  return 120;
}

function validateTreePose(pose: Pose): PoseValidationResult {
  const issues: string[] = [];
  let valid = true;
  const leftHip = kp(pose, "left_hip");
  const rightHip = kp(pose, "right_hip");
  const leftKnee = kp(pose, "left_knee");
  const rightKnee = kp(pose, "right_knee");

  if (ok(leftHip) && ok(rightHip)) {
    if (Math.abs(leftHip!.y - rightHip!.y) > 30) {
      issues.push("Hips are not level");
      valid = false;
    }
  }
  if (ok(leftKnee) && ok(rightKnee)) {
    if (Math.abs(leftKnee!.y - rightKnee!.y) < 30) {
      issues.push("Lift one knee higher for tree");
      valid = false;
    }
  }
  return { valid, issues };
}

function validateMountainPose(pose: Pose): PoseValidationResult {
  const issues: string[] = [];
  let valid = true;
  const la = kp(pose, "left_ankle");
  const ra = kp(pose, "right_ankle");
  const ls = kp(pose, "left_shoulder");
  const rs = kp(pose, "right_shoulder");
  const t = torsoLen(pose);

  if (ok(la) && ok(ra) && dist(la, ra) > t * 0.55) {
    issues.push("Bring feet closer—mountain is narrow");
    valid = false;
  }
  if (ok(ls) && ok(rs) && Math.abs(ls!.y - rs!.y) > 28) {
    issues.push("Level the shoulders");
    valid = false;
  }
  return { valid, issues };
}

function validateWarrior2(pose: Pose): PoseValidationResult {
  const issues: string[] = [];
  let valid = true;
  const lw = kp(pose, "left_wrist");
  const rw = kp(pose, "right_wrist");
  const la = kp(pose, "left_ankle");
  const ra = kp(pose, "right_ankle");
  const t = torsoLen(pose);

  if (ok(lw) && ok(rw) && Math.abs(lw!.y - rw!.y) > 45) {
    issues.push("Arms toward one line—Warrior II arms");
    valid = false;
  }
  if (ok(la) && ok(ra) && dist(la, ra) < t * 0.95) {
    issues.push("Widen your stance");
    valid = false;
  }
  return { valid, issues };
}

function validateDownwardDog(pose: Pose): PoseValidationResult {
  const issues: string[] = [];
  let valid = true;
  const ls = kp(pose, "left_shoulder");
  const rs = kp(pose, "right_shoulder");
  const lh = kp(pose, "left_hip");
  const rh = kp(pose, "right_hip");
  const lw = kp(pose, "left_wrist");
  const rw = kp(pose, "right_wrist");

  const shoulderY = ok(ls) && ok(rs) ? (ls!.y + rs!.y) / 2 : null;
  const hipY = ok(lh) && ok(rh) ? (lh!.y + rh!.y) / 2 : null;
  const wristY = ok(lw) && ok(rw) ? (lw!.y + rw!.y) / 2 : null;

  if (shoulderY != null && wristY != null && wristY < shoulderY + 15) {
    issues.push("Place hands lower—hips lift in Dog");
    valid = false;
  }
  if (hipY != null && shoulderY != null && hipY > shoulderY - 20) {
    issues.push("Lift hips higher—long spine");
    valid = false;
  }
  return { valid, issues };
}

function validateGoddess(pose: Pose): PoseValidationResult {
  const issues: string[] = [];
  let valid = true;
  const lk = kp(pose, "left_knee");
  const rk = kp(pose, "right_knee");
  const lh = kp(pose, "left_hip");
  const rh = kp(pose, "right_hip");
  const la = kp(pose, "left_ankle");
  const ra = kp(pose, "right_ankle");
  const t = torsoLen(pose);

  if (ok(la) && ok(ra) && dist(la, ra) < t * 0.85) {
    issues.push("Step feet wider for Goddess");
    valid = false;
  }
  if (ok(lk) && ok(lh) && lk!.y < lh!.y + 18) {
    issues.push("Bend knees deeper");
    valid = false;
  }
  if (ok(rk) && ok(rh) && rk!.y < rh!.y + 18) {
    issues.push("Bend both knees evenly");
    valid = false;
  }
  return { valid, issues };
}

function validateChair(pose: Pose): PoseValidationResult {
  const issues: string[] = [];
  let valid = true;
  const lk = kp(pose, "left_knee");
  const rk = kp(pose, "right_knee");
  const lh = kp(pose, "left_hip");
  const rh = kp(pose, "right_hip");
  const la = kp(pose, "left_ankle");
  const ra = kp(pose, "right_ankle");

  const hipY = ok(lh) && ok(rh) ? (lh!.y + rh!.y) / 2 : null;
  const kneeY = ok(lk) && ok(rk) ? (lk!.y + rk!.y) / 2 : null;

  if (hipY != null && kneeY != null && kneeY < hipY + 25) {
    issues.push("Sit lower—bend knees more");
    valid = false;
  }
  if (ok(la) && ok(ra) && dist(la, ra) > t * 0.55) {
    issues.push("Feet closer—chair is usually hip-width");
    valid = false;
  }
  return { valid, issues };
}

export function validatePoseForId(pose: Pose, id: PoseId): PoseValidationResult {
  switch (id) {
    case "tree":
      return validateTreePose(pose);
    case "mountain":
      return validateMountainPose(pose);
    case "warrior_2":
      return validateWarrior2(pose);
    case "downward_dog":
      return validateDownwardDog(pose);
    case "goddess":
      return validateGoddess(pose);
    case "chair":
      return validateChair(pose);
    default:
      return { valid: true, issues: [] };
  }
}
