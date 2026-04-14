import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { POSES, type PoseId } from "@/data/poses";

interface PoseGuideProps {
  selectedPoseId: PoseId;
  onPoseChange: (id: PoseId) => void;
}

export const PoseGuide = ({ selectedPoseId, onPoseChange }: PoseGuideProps) => {
  return (
    <Card className="p-6 space-y-4 shadow-lg border-border/60">
      <div className="space-y-1">
        <h2 className="text-lg font-semibold">Pose library</h2>
        <p className="text-sm text-muted-foreground">
          Pick a pose to update the guide and the live alignment hints above.
        </p>
      </div>

      <Tabs
        value={selectedPoseId}
        onValueChange={(v) => onPoseChange(v as PoseId)}
        className="w-full"
      >
        <TabsList className="flex h-auto w-full flex-wrap justify-start gap-1 bg-muted/50 p-2">
          {POSES.map((p) => (
            <TabsTrigger
              key={p.id}
              value={p.id}
              className="text-xs sm:text-sm px-2.5 py-1.5 data-[state=active]:shadow-sm"
            >
              {p.name}
            </TabsTrigger>
          ))}
        </TabsList>

        {POSES.map((p) => (
          <TabsContent key={p.id} value={p.id} className="mt-6 space-y-6 outline-none">
            <div className="flex flex-col md:flex-row gap-6 items-start">
              <div className="w-full md:w-48 shrink-0">
                <img
                  src={p.imageSrc}
                  alt={`${p.name} reference`}
                  className="w-full h-auto rounded-lg border border-border/60 bg-muted/30 object-cover aspect-square md:aspect-auto"
                />
                <p className="text-xs text-muted-foreground mt-2 italic">{p.shortHint}</p>
              </div>
              <div className="space-y-4 min-w-0 flex-1">
                <div>
                  <h3 className="text-xl font-semibold">{p.name}</h3>
                  <p className="text-sm text-muted-foreground">{p.sanskrit}</p>
                </div>
                <ol className="space-y-2 list-decimal list-inside text-muted-foreground text-sm leading-relaxed">
                  {p.steps.map((step, i) => (
                    <li key={i}>{step}</li>
                  ))}
                </ol>
                <div className="text-sm">
                  <p className="font-medium text-foreground">Key alignment</p>
                  <ul className="list-disc list-inside text-muted-foreground mt-2 space-y-1">
                    {p.alignmentPoints.map((pt, i) => (
                      <li key={i}>{pt}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </TabsContent>
        ))}
      </Tabs>
    </Card>
  );
};
