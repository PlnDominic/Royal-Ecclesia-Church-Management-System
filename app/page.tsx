"use client"

import * as React from "react"
import Link from "next/link"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { ArrowRight, Calendar } from "lucide-react"

export default function HomePage() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <div className="pointer-events-none absolute inset-0 opacity-70">
        <div className="absolute left-1/3 top-[-20%] h-[32rem] w-[32rem] rounded-full bg-amber-400/30 blur-3xl dark:bg-amber-500/20" aria-hidden />
        <div className="absolute right-[-10%] top-[25%] h-[28rem] w-[28rem] rounded-full bg-sky-400/20 blur-3xl dark:bg-sky-500/10" aria-hidden />
        <div className="absolute bottom-[-25%] left-[-10%] h-[30rem] w-[30rem] rounded-full bg-slate-400/25 blur-3xl dark:bg-slate-700/30" aria-hidden />
      </div>

      <main className="relative z-10">
        {/* Hero */}
        <section className="relative flex min-h-screen flex-col justify-between">
          <div className="absolute inset-0">
            <Image
              src="/hero.jpg"
              alt="Kadosh Royal Ecclesia Church"
              fill
              className="object-cover"
              priority
            />
            <div className="absolute inset-0 bg-gradient-to-br from-slate-900/90 via-slate-900/60 to-slate-900/30" />
          </div>

          <div className="relative z-10">
            <div className="container mx-auto px-6 py-10 lg:px-12">
              <div className="flex items-center justify-between gap-6">
                <div className="flex items-center gap-3 rounded-full bg-white/10 px-4 py-2 backdrop-blur">
                  <Image src="/logo.png" alt="Kadosh Royal Ecclesia logo" width={140} height={44} className="h-12 w-auto" priority />
                  <span className="hidden text-sm font-medium tracking-widest text-white/80 sm:inline">Kadosh Royal Ecclesia</span>
                </div>
                <div className="hidden items-center gap-4 text-sm text-white/70 md:flex">
                  <Link href="#events" className="transition hover:text-white">Events</Link>
                  <Link href="#community" className="transition hover:text-white">Community</Link>
                  <Link href="#giving" className="transition hover:text-white">Giving</Link>
                </div>
              </div>
            </div>

            <div className="container mx-auto px-6 pb-16 pt-10 lg:flex lg:items-center lg:justify-between lg:px-12 lg:pt-24">
              <div className="max-w-3xl space-y-8">
                <p className="inline-flex items-center gap-2 rounded-full bg-amber-500/15 px-4 py-1 text-sm font-medium uppercase tracking-[0.3em] text-amber-200/90">
                  A church for every generation
                </p>
                <h1 className="text-4xl font-semibold leading-tight text-white sm:text-5xl lg:text-6xl">
                  Encounter God. Grow in faith. Lead with purpose.
                </h1>
                <p className="text-lg leading-relaxed text-white/80 sm:text-xl">
                  Discover a vibrant community where worship is alive, relationships are authentic, and transformation is a shared journey. We welcome you to experience hope, healing, and purpose with us.
                </p>
                <div className="flex flex-col gap-4 sm:flex-row">
                  <Link href="/auth">
                    <Button size="lg" className="group w-full gap-2 rounded-full bg-amber-500 px-8 py-4 text-lg font-semibold text-slate-900 shadow-[0_20px_50px_-20px_rgba(245,158,11,0.9)] transition hover:-translate-y-1 hover:bg-amber-400 hover:shadow-[0_25px_60px_-20px_rgba(245,158,11,0.95)] sm:w-auto">
                      Join the community
                      <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                    </Button>
                  </Link>
                  <Link href="/auth?view=signup">
                    <Button
                      variant="outline"
                      size="lg"
                      className="w-full rounded-full border-white/40 bg-white/10 px-8 py-4 text-lg font-semibold text-white backdrop-blur transition hover:-translate-y-1 hover:bg-white/20 sm:w-auto"
                    >
                      Create an account
                    </Button>
                  </Link>
                </div>
              </div>

              <div className="mt-12 grid w-full max-w-sm gap-5 rounded-3xl border border-white/10 bg-white/5 p-6 text-white backdrop-blur-md lg:mt-0">
                <div className="flex items-center justify-between">
                  <span className="text-sm uppercase text-white/60">Upcoming service</span>
                  <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white/80">7:00 PM Every Sunday</span>
                </div>
                <p className="text-2xl font-semibold">Worship With Us</p>
                <p className="text-sm leading-relaxed text-white/70">
                  Join us onsite or online as we celebrate God&apos;s faithfulness with passionate worship and an uplifting message.
                </p>
                <div className="flex items-center gap-3 text-sm text-white/70">
                  <Calendar className="h-5 w-5" />
                  <span>Live stream available from the main auditorium</span>
                </div>
              </div>
            </div>
          </div>

        </section>
      </main>
    </div>
  )
}