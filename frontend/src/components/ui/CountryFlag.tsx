import { countryFlag } from "@/lib/utils";

/** Emoji flag by ISO 3166-1 alpha-2 code. */
export function CountryFlag({ code, label }: { code: string; label?: boolean }) {
  return (
    <span className="inline-flex items-center gap-1">
      <span aria-hidden>{countryFlag(code)}</span>
      {label && <span className="text-text-secondary">{code.toUpperCase()}</span>}
    </span>
  );
}
