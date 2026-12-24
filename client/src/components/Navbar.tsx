"use client";

import { Layers, ArrowUpRight } from "lucide-react";
import Link from "next/link";
export default function Navbar() {
  return (
    <header className="border-b border-border/70">
      <nav className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6 lg:px-12">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex size-9 items-center justify-center rounded-xl bg-primary text-white">
            <Layers size={20} strokeWidth={2.2} />
          </div>

          <span className="text-2xl font-bold tracking-tight">
            deskly<span className="text-primary">.</span>
          </span>
        </Link>

        <div className="hidden items-center gap-8 text-sm md:flex">
          <a
            href="#assistant"
            className="font-medium text-primary"
          >
            Assistant
          </a>

          <a
            href="#capabilities"
            className="text-muted transition-colors hover:text-foreground"
          >
            Capabilities
          </a>
        </div>

        <div className="flex items-center gap-4">
          <span className="hidden items-center gap-2 text-xs text-muted sm:flex">
            Demo workspace
            <ArrowUpRight size={13} />
          </span>

          <div
            title="Aarav Sharma — Demo employee"
            className="flex size-9 items-center justify-center rounded-full border border-blue-200 bg-primary-soft text-xs font-semibold text-primary"
          >
            AS
          </div>
        </div>
      </nav>
    </header>
  );
}
