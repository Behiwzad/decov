import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/ui/page-header";
import { JoinForm } from "@/components/store/join-form";

export const metadata: Metadata = { title: "ثبت فروشگاه" };

export default function JoinPage() {
  return (
    <>
      <PageHeader
        crumbs={[{ href: "/", label: "خانه" }, { href: "/pricing", label: "ویژه فروشگاه‌ها" }, { label: "ثبت فروشگاه" }]}
        title="فروشگاهت را در دکووی ثبت کن"
        desc="چند مشخصه ساده وارد کن؛ تیم دکووی ظرف ۲۴ ساعت برای فعال‌سازی پنل فروشگاه با تو تماس می‌گیرد."
      />
      <div className="container-x pb-20">
        <Suspense fallback={<div className="h-[640px] animate-pulse rounded-[24px] bg-surface" />}>
          <JoinForm />
        </Suspense>
      </div>
    </>
  );
}
