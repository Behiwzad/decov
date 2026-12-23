import { VisualizerSkeleton } from "@/components/visualizer/room-loader";

export default function Loading() {
  return (
    <div className="px-3 pb-3 pt-2 md:px-4 lg:box-border lg:h-[calc(100dvh-73px)] lg:overflow-hidden">
      <VisualizerSkeleton />
    </div>
  );
}
