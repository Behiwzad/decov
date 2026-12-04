import type { Metadata } from "next";
import { StoresExplorer } from "@/components/store/stores-explorer";
import { PageHeader } from "@/components/ui/page-header";
import { ButtonLink } from "@/components/ui/button";
import { Icon, Store01Icon } from "@/components/ui/icon";

export const metadata: Metadata = { title: "فروشگاه‌ها" };

export default function StoresPage() {
  return (
    <>
      <PageHeader
        crumbs={[{ href: "/", label: "خانه" }, { label: "فروشگاه‌ها" }]}
        title="فروشگاه‌های دکووی"
        desc="هر فروشگاه سایت اختصاصی خودش را در دکووی دارد. فروشگاه‌های دارای نشان «امتحان در اتاق» محصولاتشان را به هوش مصنوعی ما وصل کرده‌اند."
        action={
          <ButtonLink href="/pricing" variant="inverse">
            <Icon icon={Store01Icon} size={18} />
            فروشگاه خودت را بساز
          </ButtonLink>
        }
      />
      <section className="container-x">
        <StoresExplorer />
      </section>
    </>
  );
}
