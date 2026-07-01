import { CompareModes } from "@/components/compare/CompareModes";
import { PageHeader } from "@/components/ui/PageHeader";
import { getT } from "@/lib/i18n-server";

export const metadata = {
  title: "Compare — NusaWatch",
  description: "Compare media perception of two countries or two topics side by side.",
};

export default function ComparePage() {
  const t = getT();
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={t("page.compare.eyebrow")}
        title={t("page.compare.title")}
        description={t("page.compare.desc")}
      />
      <CompareModes />
    </div>
  );
}
