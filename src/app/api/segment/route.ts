import { NextResponse } from "next/server";
import { MOCK_MASKS, type SegmentMask } from "@/lib/segment-mock";

/**
 * POST /api/segment
 * Body: multipart/form-data with `image`.
 * Returns wall/floor masks as normalized polygons (0..1).
 *
 * TODO(model): forward the image to the Decov segmentation service
 * (e.g. process.env.SEGMENT_API_URL) and convert its masks to polygons
 * or return mask PNG URLs. The response shape below is what the
 * visualizer expects, so only this handler needs to change.
 */
export type { SegmentMask };

export async function POST(req: Request) {
  const form = await req.formData();
  const file = form.get("image");
  if (!(file instanceof Blob)) {
    return NextResponse.json({ error: "تصویری ارسال نشده است" }, { status: 400 });
  }
  if (file.size > 12 * 1024 * 1024) {
    return NextResponse.json({ error: "حجم تصویر باید کمتر از ۱۲ مگابایت باشد" }, { status: 413 });
  }

  // simulated latency of the model
  await new Promise((r) => setTimeout(r, 1400));

  const masks: SegmentMask[] = MOCK_MASKS;

  return NextResponse.json({ masks, mock: true });
}
