import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Package, Search, UserCog, BarChart3, ShieldCheck, Truck, ArrowRight, Sparkles } from "lucide-react";

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-background via-background to-accent/20">
      {/* Top nav */}
      <header className="sticky top-0 z-30 border-b bg-background/80 backdrop-blur-md">
        <div className="container mx-auto px-4 h-16 flex justify-between items-center">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="bg-brand-gradient p-2 rounded-lg shadow-soft group-hover:shadow-elevated transition-shadow">
              <Package className="h-5 w-5 text-white" />
            </div>
            <span className="font-display font-bold text-xl tracking-tight">Cargo Tracker</span>
          </Link>
          <div className="flex gap-2">
            <Button asChild variant="ghost" size="sm">
              <Link href="/track"><Search className="mr-2 h-4 w-4" />Track</Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link href="/login">Login</Link>
            </Button>
            <Button asChild size="sm" className="bg-brand-gradient hover:opacity-90 border-0 text-white">
              <Link href="/register">Sign Up</Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="container mx-auto px-4 pt-16 md:pt-24 pb-16">
          <div className="max-w-4xl mx-auto text-center space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full bg-accent px-3 py-1 text-xs font-medium text-accent-foreground border">
              <Sparkles className="h-3.5 w-3.5" />
              Role-based access &middot; Live dashboards &middot; Geolocation capture
            </div>
            <h1 className="text-4xl md:text-6xl font-display font-bold tracking-tight leading-tight">
              <span className="text-brand-gradient">Cargo Tracking</span> made simple.
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              A modern operations platform for admins, staff, and customers. Create shipments,
              update statuses on the go, and keep everyone in the loop — all from one place.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
              <Button asChild size="lg" className="bg-brand-gradient hover:opacity-90 border-0 text-white shadow-elevated">
                <Link href="/track">
                  <Search className="mr-2 h-5 w-5" />
                  Track a Package
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="/login">
                  <UserCog className="mr-2 h-5 w-5" />
                  Admin / Staff Login
                </Link>
              </Button>
            </div>
          </div>
        </section>

        {/* Feature grid */}
        <section className="container mx-auto px-4 pb-20">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-5xl mx-auto">
            <FeatureCard
              icon={<BarChart3 className="h-6 w-6" />}
              title="Beautiful Dashboards"
              description="Pie charts, weekly and monthly trends, status breakdowns — at a glance."
            />
            <FeatureCard
              icon={<Truck className="h-6 w-6" />}
              title="Manual Status Updates"
              description="Admins and staff update cargo status with location, notes, and geolocation."
            />
            <FeatureCard
              icon={<ShieldCheck className="h-6 w-6" />}
              title="Secure & Role-based"
              description="JWT auth, refresh tokens, rate limiting, permission-based access control."
            />
          </div>
        </section>
      </main>

      <footer className="border-t py-6 bg-card">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          &copy; 2026 Cargo Tracker. Built with Next.js, Express, Prisma, PostgreSQL.
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <div className="group rounded-xl border bg-card p-6 shadow-soft hover:shadow-elevated transition-all hover:-translate-y-0.5">
      <div className="bg-soft-gradient w-12 h-12 rounded-lg flex items-center justify-center text-primary mb-3 group-hover:scale-110 transition-transform">
        {icon}
      </div>
      <h3 className="font-display font-semibold text-lg mb-1">{title}</h3>
      <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>
      <div className="mt-3 inline-flex items-center text-xs font-medium text-primary opacity-0 group-hover:opacity-100 transition-opacity">
        Learn more <ArrowRight className="ml-1 h-3 w-3" />
      </div>
    </div>
  );
}
