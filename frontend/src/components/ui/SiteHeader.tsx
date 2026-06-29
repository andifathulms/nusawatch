import Link from "next/link";
import { LiveBadge } from "./LiveBadge";

const NAV = [
  { href: "/", label: "Indonesia" },
  { href: "/ikn", label: "IKN Watch" },
  { href: "/pulse", label: "Pulse" },
  { href: "/topic", label: "NarrativeMap" },
  { href: "/compare", label: "Compare" },
  { href: "/about", label: "About" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-void/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2">
            <span className="data-num text-xl font-bold tracking-tight text-text-primary">
              SOROT
            </span>
            <span className="h-2 w-2 rounded-full bg-signal-blue" />
          </Link>
          <nav className="hidden gap-4 md:flex">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-sm text-text-secondary transition-colors hover:text-text-primary"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
        <LiveBadge />
      </div>
    </header>
  );
}
