"use client";

import { Button, ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <div className="container-x section-y">
      <EmptyState kind="404" title="مشکلی پیش آمد" desc="این صفحه درست بارگذاری نشد. دوباره تلاش کن یا به خانه برگرد.">
        <Button onClick={reset}>تلاش دوباره</Button>
        <ButtonLink href="/" variant="outline">
          بازگشت به خانه
        </ButtonLink>
      </EmptyState>
    </div>
  );
}
