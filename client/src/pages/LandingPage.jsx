import { Link } from 'react-router-dom';
import {
  Accessibility,
  ArrowRight,
  CheckCircle2,
  Compass,
  FileWarning,
  MapPin,
  RefreshCw,
  Route,
  ShieldAlert,
  SlidersHorizontal,
} from 'lucide-react';
import { BrandLogo } from '../components/layout/BrandLogo';
import { Footer } from '../components/layout/Footer';
import { useAuth } from '../context/AuthContext';

export default function LandingPage() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <a href="#landing-main" className="skip-link">
        Skip to main content
      </a>

      {/* Public Landing Navbar */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <BrandLogo />
          <nav aria-label="Primary" className="hidden items-center gap-6 md:flex">
            <a href="#problem" className="text-sm font-medium text-slate-700 hover:text-navy-900">
              Why PathAble
            </a>
            <a href="#features" className="text-sm font-medium text-slate-700 hover:text-navy-900">
              Features
            </a>
            <a
              href="#how-it-works"
              className="text-sm font-medium text-slate-700 hover:text-navy-900"
            >
              How It Works
            </a>
            <a href="#pilot" className="text-sm font-medium text-slate-700 hover:text-navy-900">
              Campus Pilot
            </a>
          </nav>
          <div className="flex items-center gap-2.5">
            {isAuthenticated ? (
              <Link
                to="/map"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-navy-900 px-4 text-sm font-semibold text-white hover:bg-navy-800"
              >
                Open Map
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="inline-flex min-h-[44px] items-center rounded-lg px-3.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
                >
                  Sign in
                </Link>
                <Link
                  to="/map"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-navy-900 px-4 text-sm font-semibold text-white hover:bg-navy-800"
                >
                  Explore Map
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main id="landing-main" className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden bg-gradient-to-br from-navy-950 via-navy-900 to-navy-800 text-white">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
            <div className="grid items-center gap-12 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <span className="inline-flex items-center gap-2 rounded-full border border-teal-400/30 bg-teal-500/15 px-3.5 py-1 text-xs font-semibold text-teal-200">
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  Pilot Campus: MNNIT Allahabad
                </span>

                <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
                  Every Path Should Be Accessible.
                </h1>

                <p className="mt-5 max-w-2xl text-lg text-sky-100/90 leading-relaxed">
                  Discover accessible routes across campus with navigation designed around your
                  mobility needs.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <Link
                    to="/map"
                    className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-teal-500 px-6 py-3 text-base font-semibold text-navy-950 shadow-lg hover:bg-teal-400 transition-colors"
                  >
                    Explore Campus Map
                    <ArrowRight className="h-5 w-5" aria-hidden="true" />
                  </Link>
                  <a
                    href="#how-it-works"
                    className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-6 py-3 text-base font-semibold text-white hover:bg-white/20 transition-colors"
                  >
                    Learn How It Works
                  </a>
                </div>
              </div>

              {/* Clean Illustrative Preview Card */}
              <div className="lg:col-span-5">
                <div className="rounded-2xl border border-white/15 bg-white/10 p-6 backdrop-blur-md shadow-2xl">
                  <div className="flex items-center justify-between border-b border-white/15 pb-4">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-500/20 text-teal-300">
                        <Accessibility className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-white">Accessible Route Check</p>
                        <p className="text-xs text-sky-200">Example mobility-aware comparison</p>
                      </div>
                    </div>
                    <span className="rounded-full bg-emerald-500/20 px-2.5 py-1 text-xs font-semibold text-emerald-200">
                      Step-free
                    </span>
                  </div>

                  <div className="mt-5 space-y-3">
                    <div className="rounded-xl bg-navy-950/60 p-3.5 border border-white/10">
                      <p className="text-xs font-semibold uppercase tracking-wider text-red-300">
                        Standard Shortest Path
                      </p>
                      <p className="mt-1 text-sm text-sky-100">
                        Includes staircase shortcut or steep gradient unsuitable for wheelchair
                        access.
                      </p>
                    </div>
                    <div className="rounded-xl bg-teal-500/15 p-3.5 border border-teal-400/30">
                      <p className="text-xs font-semibold uppercase tracking-wider text-teal-200">
                        PathAble Recommended Route
                      </p>
                      <p className="mt-1 text-sm text-white">
                        Selects ramp-equipped walkways within your maximum slope limit and avoids
                        verified barriers.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Problem Section */}
        <section id="problem" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5">
              <span className="text-xs font-bold uppercase tracking-wider text-teal-700">
                The Challenge
              </span>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-navy-900">
                Why the shortest route is not always an accessible route
              </h2>
              <p className="mt-4 text-base text-slate-600 leading-relaxed">
                Standard map tools optimize strictly for physical distance. Across a large university
                campus, the shortest walkway often crosses stairs, steep ramps, narrow pinch
                points, or temporary construction zones.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
              {[
                {
                  title: 'Unmarked Stairs & Kerbs',
                  desc: 'A few steps along a shortcut can turn a quick trip into an impassable barrier for wheelchair users.',
                },
                {
                  title: 'Steep Slopes & Narrow Paths',
                  desc: 'Pathway incline and clear width determine whether a route is safe and usable independently.',
                },
                {
                  title: 'Temporary Campus Obstructions',
                  desc: 'Maintenance work, broken ramps, and blocked entrances change day to day and invalidate static maps.',
                },
                {
                  title: 'Lack of Clear Explanations',
                  desc: 'Users need to know why a detour is suggested and step-by-step directions they can rely on.',
                },
              ].map((card) => (
                <div
                  key={card.title}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
                >
                  <h3 className="text-base font-semibold text-navy-900">{card.title}</h3>
                  <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">{card.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="border-y border-slate-200 bg-white py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <span className="text-xs font-bold uppercase tracking-wider text-teal-700">
                Core Capabilities
              </span>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-navy-900">
                Built around real mobility constraints and community verification
              </h2>
            </div>

            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  icon: Route,
                  title: 'Accessible Route Planning',
                  desc: 'Submit wheelchair, stair avoidance, ramp, and maximum slope preferences to compute tailored routes.',
                },
                {
                  icon: Compass,
                  title: 'Interactive Campus Map',
                  desc: 'Inspect campus buildings, pathway statuses, and reported barriers with clear non-color indicators.',
                },
                {
                  icon: FileWarning,
                  title: 'Community Barrier Reporting',
                  desc: 'Report broken ramps, blocked paths, or uneven surfaces with optional photos and map coordinates.',
                },
                {
                  icon: RefreshCw,
                  title: 'Live Backend Status Updates',
                  desc: 'Refresh from the backend to see verified blocks and reopened pathways as administrators resolve reports.',
                },
              ].map((feature) => {
                const Icon = feature.icon;
                return (
                  <div
                    key={feature.title}
                    className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6 transition-shadow hover:shadow-md"
                  >
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy-900 text-white">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <h3 className="mt-4 text-base font-semibold text-navy-900">{feature.title}</h3>
                    <p className="mt-2 text-sm text-slate-600 leading-relaxed">{feature.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section id="how-it-works" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-xs font-bold uppercase tracking-wider text-teal-700">
              Workflow
            </span>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-navy-900">
              How PathAble Works
            </h2>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                step: '01',
                icon: MapPin,
                title: 'Choose destination',
                desc: 'Search campus buildings or pick your start and end points directly from the map.',
              },
              {
                step: '02',
                icon: SlidersHorizontal,
                title: 'Set accessibility preferences',
                desc: 'Toggle wheelchair mode, stair avoidance, ramp needs, and maximum acceptable slope.',
              },
              {
                step: '03',
                icon: CheckCircle2,
                title: 'Discover an accessible route',
                desc: 'View the recommended path, distance, explanation, and screen-reader-friendly steps.',
              },
              {
                step: '04',
                icon: ShieldAlert,
                title: 'Report barriers & help',
                desc: 'Flag new obstacles and confirm or dispute existing reports so the campus map stays accurate.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="relative rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold tracking-widest text-teal-700">
                      STEP {item.step}
                    </span>
                    <Icon className="h-5 w-5 text-navy-800" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-navy-900">{item.title}</h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Campus Pilot Section */}
        <section id="pilot" className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-navy-900 px-6 py-10 text-white sm:px-10 sm:py-12 shadow-lg">
            <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-8">
                <span className="text-xs font-bold uppercase tracking-wider text-teal-300">
                  Pilot Deployment
                </span>
                <h2 className="mt-2 text-2xl font-bold sm:text-3xl">
                  Piloting Accessible Campus Navigation at MNNIT Allahabad
                </h2>
                <p className="mt-3 text-sm sm:text-base text-sky-100/90 leading-relaxed max-w-2xl">
                  PathAble begins with a focused pilot covering key campus gateways, academic
                  buildings, administrative blocks, and connecting walkways at MNNIT Allahabad.
                  Campus survey data and community feedback work together to keep pathway
                  accessibility transparent and actionable.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
                <Link
                  to="/map"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-teal-500 px-5 py-3 text-sm font-semibold text-navy-950 hover:bg-teal-400"
                >
                  Launch Campus Map
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/report"
                  className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-white/25 px-5 py-3 text-sm font-semibold text-white hover:bg-white/10"
                >
                  Report a Barrier
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
