import { CountryCompare } from "@/components/compare/CountryCompare";

export const metadata = {
  title: "Country Compare — Sorot",
  description: "Compare media perception of two countries side by side.",
};

export default function ComparePage() {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl">Country Compare</h1>
        <p className="mt-1 text-sm text-text-secondary">
          See how the world&apos;s media perceives two countries side by side.
        </p>
      </header>
      <CountryCompare />
    </div>
  );
}
