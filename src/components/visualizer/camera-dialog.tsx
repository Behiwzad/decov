"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Icon, Camera01Icon, Cancel01Icon } from "@/components/ui/icon";
import { useScrollLock } from "@/lib/scroll-lock";

const reasons: Record<string, string> = {
  NotAllowedError: "اجازهٔ دوربین داده نشده. از تنظیمات سایت در مرورگر آن را فعال کن.",
  NotFoundError: "دوربینی روی این دستگاه پیدا نشد.",
  NotReadableError: "برنامهٔ دیگری از دوربین استفاده می‌کند. آن را ببند و دوباره امتحان کن.",
};

/** Live camera for computers. Phones open their own camera app instead (see UploadBox). */
export function CameraDialog({ onShot, onClose }: { onShot: (f: File) => void; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  useScrollLock(true);

  useEffect(() => {
    const el = dialog.current;
    if (el && !el.open) el.showModal();
    let live = true;
    let stream: MediaStream | undefined;
    (async () => {
      try {
        // missing on pages that are not served over https
        if (!navigator.mediaDevices) throw new Error();
        stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: "environment" }, width: { ideal: 1920 }, height: { ideal: 1440 } } });
        if (!live || !video.current) return stream.getTracks().forEach((t) => t.stop());
        video.current.srcObject = stream;
      } catch (e) {
        if (live) setError(reasons[(e as Error).name] ?? "دوربین باز نشد. می‌توانی عکس را آپلود کنی.");
      }
    })();
    return () => {
      live = false;
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const shoot = () => {
    const v = video.current;
    if (!v?.videoWidth) return;
    const c = document.createElement("canvas");
    c.width = v.videoWidth;
    c.height = v.videoHeight;
    c.getContext("2d")!.drawImage(v, 0, 0);
    c.toBlob(
      (b) => {
        if (!b) return;
        onShot(new File([b], "room.jpg", { type: "image/jpeg" }));
        onClose();
      },
      "image/jpeg",
      0.92,
    );
  };

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      aria-labelledby="camera-title"
      className="popover m-auto w-[min(44rem,calc(100vw-2.5rem))] rounded-3xl p-0 text-fg backdrop:bg-black/60 backdrop:backdrop-blur-md"
    >
      <div className="flex flex-col gap-4 p-4">
        <div className="flex items-center justify-between">
          <h2 id="camera-title" className="text-base font-bold">
            عکس گرفتن از اتاق
          </h2>
          <button type="button" onClick={onClose} aria-label="بستن دوربین" className="grid size-9 place-items-center rounded-lg text-muted transition-colors hover:bg-surface-2 hover:text-fg">
            <Icon icon={Cancel01Icon} size={18} />
          </button>
        </div>
        <div className="relative grid aspect-[4/3] max-h-[65dvh] w-full place-items-center overflow-hidden rounded-2xl bg-surface-2">
          <video ref={video} autoPlay muted playsInline onLoadedMetadata={() => setReady(true)} className="absolute inset-0 h-full w-full object-contain" />
          {!ready && (
            <p role="status" className="relative max-w-xs px-6 text-center text-sm leading-6 text-muted">
              {error ?? "در حال باز کردن دوربین…"}
            </p>
          )}
        </div>
        <Button disabled={!ready} onClick={shoot} className="w-full">
          <Icon icon={Camera01Icon} size={18} />
          گرفتن عکس
        </Button>
      </div>
    </dialog>
  );
}
