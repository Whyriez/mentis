import Link from "next/link";
import { ArrowRight, BarChart3, BookOpen, Calculator, Map } from "lucide-react";
import { MentisLogo } from "@/components/ui/mentis-logo";
import { buttonVariants } from "@/components/ui/button";
import { ThemeToggle } from "@/components/layout/theme-toggle";

const features = [
  { href: "/arithmetic", title: "Arithmetic practice", description: "Build speed with adjustable drills and worked answers.", icon: Calculator },
  { href: "/learn", title: "Lessons", description: "Study a technique, then apply it in practice.", icon: BookOpen },
  { href: "/analytics", title: "Analytics", description: "Review accuracy and see where to focus next.", icon: BarChart3 },
  { href: "/roadmap", title: "Roadmap", description: "Plan daily practice around your study goals.", icon: Map },
];

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex min-h-16 max-w-6xl items-center justify-between gap-2 px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2 font-display text-2xl">
            <MentisLogo size={34} aria-hidden="true" />
            <span className="max-[374px]:sr-only">Mentis</span>
          </Link>
          <div className="flex items-center gap-1 sm:gap-3">
            <ThemeToggle />
            <Link href="/login" className={buttonVariants({ variant: "ghost", size: "sm" })}>Log in</Link>
            <Link href="/dashboard" className={buttonVariants({ size: "sm" })}>Dashboard</Link>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 space-y-8 px-4 py-8 sm:px-6 sm:py-12 lg:py-16">
        <section className="mentis-panel grid items-center gap-8 p-5 sm:p-8 lg:grid-cols-[1.2fr_1fr] lg:p-12">
          <div className="space-y-5">
            <h1 className="mentis-heading text-left">Train your mental math.</h1>
            <p className="max-w-md text-base leading-relaxed text-muted-foreground">
              Follow worked examples, practice at your pace, and build accuracy for timed psychometric tests.
            </p>
            <div className="flex flex-wrap gap-2">
              <Link href="/register" className={buttonVariants()}>Create an account <ArrowRight aria-hidden="true" /></Link>
              <Link href="/arithmetic" className={buttonVariants({ variant: "outline" })}>Try a drill</Link>
            </div>
          </div>
          <Link href="/arithmetic/hitung-cepat" className="mentis-board block space-y-4 p-5 sm:p-7">
            <div className="flex items-center justify-between gap-2 text-sm text-board-muted">
              <span>Worked example</span><ArrowRight size={16} aria-hidden="true" />
            </div>
            <p className="font-display text-4xl tabular-nums sm:text-5xl">24 × 13</p>
            <p className="border-t border-board-muted/30 pt-4 font-mono text-sm text-board-muted">24 × 10 + 24 × 3 = 312</p>
          </Link>
        </section>
        <nav aria-label="Learning tools" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {features.map(({ href, title, description, icon: Icon }) => (
            <Link href={href} key={href} className="mentis-panel space-y-2 p-4 transition-colors hover:border-primary">
              <div className="flex items-center gap-2">
                <Icon className="size-4 shrink-0 text-primary" aria-hidden="true" />
                <h2 className="font-semibold">{title}</h2>
              </div>
              <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>
            </Link>
          ))}
        </nav>
      </main>
      <footer className="border-t border-border px-4 py-5 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} Mentis
      </footer>
    </div>
  );
}
