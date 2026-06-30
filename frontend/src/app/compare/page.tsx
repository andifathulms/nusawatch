import { CountryCompare } from "@/components/compare/CountryCompare";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata = {
  title: "Country Compare — NusaWatch",
  description: "Compare media perception of two countries side by side.",
};

export default function ComparePage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Side by side"
        title="Country Compare"
        description="See how the world's media perceives two countries side by side — tone, volume and reliability over your chosen window."
      />
      <CountryCompare />
    </div>
  );
}
