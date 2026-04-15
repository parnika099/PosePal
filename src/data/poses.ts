export type PoseId =
  | "tree"
  | "mountain"
  | "warrior_2"
  | "downward_dog"
  | "goddess"
  | "chair";

export interface PoseDefinition {
  id: PoseId;
  name: string;
  sanskrit: string;
  /** Public URL path (file lives under /public) */
  imageSrc: string;
  steps: string[];
  alignmentPoints: string[];
  shortHint: string;
}

export const POSES: PoseDefinition[] = [
  {
    id: "tree",
    name: "Tree Pose",
    sanskrit: "Vrksasana",
    imageSrc: "/lovable-uploads/d8e45e92-d717-4000-887a-f31dceec369f.png",
    shortHint: "Level hips and lift the knee without collapsing the standing hip.",
    steps: [
      "Stand tall with feet together and weight even.",
      "Shift weight into your left foot and ground through the big toe mound.",
      "Lift your right foot and place it on the inner calf or thigh—never on the knee.",
      "Square your hips forward and lengthen through the crown of the head.",
      "Bring palms together at the heart or reach arms overhead softly.",
      "Pick a steady gaze (drishti) and breathe for 30–60 seconds.",
      "Release with control and repeat on the second side.",
    ],
    alignmentPoints: [
      "Standing leg is firm but the knee is not locked backward.",
      "Lifted knee opens to the side without hiking the hip.",
      "Ribs stay stacked over the pelvis—avoid leaning the torso.",
    ],
  },
  {
    id: "mountain",
    name: "Mountain Pose",
    sanskrit: "Tadasana",
    imageSrc: "/lovable-uploads/tadasana.png",
    shortHint: "Feet hip-width, ears over shoulders over hips.",
    steps: [
      "Stand with feet parallel, a fist-width apart or big toes lightly touching.",
      "Spread toes, root down through the four corners of each foot.",
      "Micro-bend the knees, lift kneecaps, and engage the thighs.",
      "Lengthen the spine; roll shoulders back and down.",
      "Arms rest by your sides with palms facing forward or inward.",
      "Breathe evenly for 8–10 slow breaths.",
    ],
    alignmentPoints: [
      "Weight is balanced left–right and front–back.",
      "Pelvis is neutral—no exaggerated tuck or arch.",
      "Chin level; neck is an extension of the spine.",
    ],
  },
  {
    id: "warrior_2",
    name: "Warrior II",
    sanskrit: "Virabhadrasana II",
    imageSrc: "/lovable-uploads/warrior_2.png",
    shortHint: "Front knee tracks over the ankle; arms reach long like a “T”.",
    steps: [
      "From a wide stance, turn the front foot forward 90° and back foot in slightly.",
      "Bend the front knee toward90° so it stacks over the ankle.",
      "Open hips and shoulders to the long edge of the mat.",
      "Reach arms to front and back, palms down, shoulders relaxed.",
      "Gaze past the front fingertips.",
      "Hold 30–60 seconds, then switch lead leg.",
    ],
    alignmentPoints: [
      "Torso stays vertical—don’t lean toward the bent knee.",
      "Back leg is strong; outer edge of the back foot roots down.",
      "Front knee aims toward the middle toe, not collapsing inward.",
    ],
  },
  {
    id: "downward_dog",
    name: "Downward-Facing Dog",
    sanskrit: "Adho Mukha Svanasana",
    imageSrc: "/lovable-uploads/Adho Mukha Svanasana.png",
    shortHint: "Long spine first; heels may lift—hips lift up and back.",
    steps: [
      "Start on hands and knees; wrists under shoulders, knees under hips.",
      "Tuck toes and lift hips up and back into an inverted “V”.",
      "Spread fingers wide; press evenly through hands.",
      "Externally rotate upper arms; relax the neck and let the head hang.",
      "Pedal the legs or soften knees to lengthen the spine.",
      "Hold 5–10 breaths.",
    ],
    alignmentPoints: [
      "Ribs knit slightly so the lower back doesn’t over-arch.",
      "Shoulders draw away from ears.",
      "Weight shifts between hands and feet without dumping into wrists.",
    ],
  },
  {
    id: "goddess",
    name: "Goddess Pose",
    sanskrit: "Utkata Konasana",
    imageSrc: "/lovable-uploads/Utkata Konasana.png",
    shortHint: "Knees track over toes; torso stays tall.",
    steps: [
      "Step feet wide and turn toes out about 45°.",
      "Bend knees deeply until thighs approach parallel to the floor.",
      "Stack knees over ankles; keep heels grounded if possible.",
      "Lift through the chest; arms can be cactus or hands at heart.",
      "Hold 30–45 seconds, breathing steadily.",
      "Straighten legs with control to exit.",
    ],
    alignmentPoints: [
      "Core supports the lower back—avoid dumping the pelvis.",
      "Knees open in line with toes, not rolling inward.",
      "Collarbones stay broad.",
    ],
  },
  {
    id: "chair",
    name: "Chair Pose",
    sanskrit: "Utkatasana",
    imageSrc: "/lovable-uploads/Utkatasana.png",
    shortHint: "Sit back as if into a chair; weight in heels.",
    steps: [
      "Stand with feet together or hip-width, toes forward.",
      "On an exhale, bend knees and sit hips back and down.",
      "Reach arms overhead alongside the ears with soft shoulders.",
      "Keep knees tracking over toes; shins stay roughly vertical.",
      "Hold 30–45 seconds with smooth breath.",
      "Root through feet to stand tall.",
    ],
    alignmentPoints: [
      "Ribs and pelvis stay connected—avoid excessive rib flare.",
      "Weight is slightly back so you can wiggle toes.",
      "Neck is long; gaze can be forward or slightly up.",
    ],
  },
];

export const DEFAULT_POSE_ID: PoseId = "tree";

export function getPoseById(id: PoseId): PoseDefinition | undefined {
  return POSES.find((p) => p.id === id);
}
