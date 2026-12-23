import type { Metadata } from "next";
import { Suspense } from "react";
import { VisualizerSkeleton } from "@/components/visualizer/room-loader";
import { Visualizer } from "@/components/visualizer/visualizer";

export const metadata: Metadata = {
  title: "اتاق هوشمند",
  description: "عکس اتاقت را آپلود کن؛ هوش مصنوعی دکووی دیوار و کف را تشخیص می‌دهد تا محصولات واقعی را روی آن امتحان کنی.",
};

export default function VisualizerPage() {
  return (
    <div className="px-3 pb-3 pt-2 md:px-4 lg:box-border lg:h-[calc(100dvh-73px)] lg:overflow-hidden">
      <Suspense fallback={<VisualizerSkeleton />}>
        <Visualizer />
      </Suspense>
    </div>
  );
}
