import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";

export default function NotFound() {
  return (
    <div className="container-x section-y">
      <EmptyState kind="404" title="این اتاق هنوز ساخته نشده!" desc="صفحه‌ای که دنبالش بودی پیدا نشد؛ شاید آدرس اشتباه است یا این محصول دیگر موجود نیست.">
        <ButtonLink href="/">بازگشت به خانه</ButtonLink>
        <ButtonLink href="/products" variant="outline">
          مشاهده محصولات
        </ButtonLink>
      </EmptyState>
    </div>
  );
}
