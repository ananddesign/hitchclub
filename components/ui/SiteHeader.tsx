import Link from "next/link";

export function Wordmark({ small = false }: { small?: boolean }) {
  return (
    <Link href="/" className="group inline-flex items-baseline gap-1.5 leading-none">
      <span style={{ fontFamily: "Oranienbaum, Georgia, serif" }} className={`tracking-[-.05em] ${small ? "text-2xl" : "text-3xl"}`}>hitchclub</span>
    </Link>
  );
}

export function SiteHeader() {
  return (
    <header className="mx-auto flex max-w-7xl items-center justify-between px-4 py-5 sm:px-8">
      <Wordmark />
      <nav className="flex items-center gap-1 text-sm sm:gap-4">
        <Link href="/#gallery" className="hidden px-2 py-1 text-ink-2 hover:text-ink sm:inline">
          Designs
        </Link>
        <Link href="/#classic" className="hidden px-2 py-1 text-ink-2 hover:text-ink sm:inline">
          Classic invites
        </Link>
        <Link href="/create" className="btn-primary btn-sm">
          Create
        </Link>
      </nav>
    </header>
  );
}
