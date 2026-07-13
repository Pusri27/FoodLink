import React from "react";

// Base Skeleton unit that pulses
export function SkeletonBlock({ className = "", style = {} }) {
  return (
    <div
      className={`animate-pulse bg-zinc-250 dark:bg-zinc-800 rounded ${className}`}
      style={{
        animationDuration: "1.5s",
        ...style
      }}
    />
  );
}

// Sidebar skeleton matching the navigation of dashboards
export function SkeletonSidebar() {
  return (
    <div className="h-screen w-64 fixed left-0 top-0 border-r border-outline-variant dark:border-zinc-800 bg-surface dark:bg-zinc-900 flex flex-col py-6 px-4 z-50">
      {/* Brand Identity Skeleton */}
      <div className="px-4 py-4 mb-6 flex items-center gap-3 border-b border-outline-variant/60 dark:border-zinc-800/60 pb-5">
        <SkeletonBlock className="w-10 h-10 rounded-xl" />
        <div className="flex-1 space-y-2">
          <SkeletonBlock className="h-4 w-2/3" />
          <SkeletonBlock className="h-3 w-1/2" />
        </div>
      </div>

      {/* Nav Menu Items Skeletons */}
      <div className="flex-grow flex flex-col gap-3">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="flex items-center gap-3 px-4 py-3 rounded-xl">
            <SkeletonBlock className="w-6 h-6 rounded-md" />
            <SkeletonBlock className="h-4 flex-1" />
          </div>
        ))}
      </div>

      {/* Footer Nav Skeletons */}
      <div className="mt-auto border-t border-outline-variant dark:border-zinc-800 pt-4 flex flex-col gap-3">
        <div className="flex items-center gap-3 px-4 py-3 rounded-xl">
          <SkeletonBlock className="w-6 h-6 rounded-md" />
          <SkeletonBlock className="h-4 w-3/4" />
        </div>
        <div className="flex items-center gap-3 px-4 py-3 rounded-xl">
          <SkeletonBlock className="w-6 h-6 rounded-md" />
          <SkeletonBlock className="h-4 w-1/2" />
        </div>
      </div>
    </div>
  );
}

// Header skeleton matching top navigation
export function SkeletonHeader() {
  return (
    <header className="fixed top-0 right-0 w-[calc(100%-256px)] h-16 bg-surface/80 dark:bg-zinc-900/80 backdrop-blur-md border-b border-outline-variant dark:border-zinc-800 flex justify-between items-center px-8 z-40">
      <SkeletonBlock className="h-10 w-96 rounded-full" />
      <div className="flex items-center gap-6">
        <SkeletonBlock className="w-9 h-9 rounded-full" />
        <SkeletonBlock className="w-9 h-9 rounded-full" />
        <SkeletonBlock className="w-9 h-9 rounded-full" />
        <div className="flex items-center gap-3 border-l border-outline-variant dark:border-zinc-800 pl-6">
          <div className="space-y-1.5 hidden sm:block text-right">
            <SkeletonBlock className="h-3 w-20" />
            <SkeletonBlock className="h-2 w-16 ml-4" />
          </div>
          <SkeletonBlock className="w-10 h-10 rounded-full" />
        </div>
      </div>
    </header>
  );
}

// Stats Cards Grid Skeleton
export function SkeletonStatsCards({ count = 4 }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="bg-surface dark:bg-zinc-900 p-6 rounded-xl border border-outline-variant dark:border-zinc-800 shadow-level-2 space-y-4"
        >
          <div className="flex justify-between items-center">
            <SkeletonBlock className="h-4 w-1/2" />
            <SkeletonBlock className="w-8 h-8 rounded-lg" />
          </div>
          <SkeletonBlock className="h-8 w-2/3" />
          <SkeletonBlock className="h-3 w-1/3" />
        </div>
      ))}
    </div>
  );
}

// Map or Globe Visual Area Skeleton
export function SkeletonVisualArea() {
  return (
    <div className="bg-surface dark:bg-zinc-900 p-8 rounded-xl border border-outline-variant dark:border-zinc-800 shadow-level-2">
      <div className="flex justify-between items-start mb-6">
        <div className="space-y-2 flex-1">
          <SkeletonBlock className="h-5 w-1/3" />
          <SkeletonBlock className="h-4 w-1/2" />
        </div>
        <SkeletonBlock className="w-20 h-6 rounded-full" />
      </div>
      {/* Visual Placeholder (Simulating globe / map / charts) */}
      <div className="h-[400px] w-full rounded-lg overflow-hidden relative">
        <SkeletonBlock className="w-full h-full" />
        {/* Mock connections / nodes floating */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-80 h-80 rounded-full border-4 border-dashed border-zinc-300 dark:border-zinc-700 animate-spin" style={{ animationDuration: '20s' }} />
        </div>
      </div>
    </div>
  );
}

// Sidebar list / Live feeds Skeleton
export function SkeletonList({ title = "Loading Feed", itemsCount = 4 }) {
  return (
    <div className="bg-surface dark:bg-zinc-900 p-6 rounded-xl border border-outline-variant dark:border-zinc-800 shadow-level-2 flex flex-col h-full space-y-6">
      <div className="flex justify-between items-center border-b border-outline-variant/60 dark:border-zinc-800/60 pb-4">
        <SkeletonBlock className="h-5 w-1/2" />
        <SkeletonBlock className="w-16 h-5 rounded-full" />
      </div>
      <div className="flex-grow space-y-6">
        {Array.from({ length: itemsCount }).map((_, i) => (
          <div key={i} className="flex gap-4">
            <SkeletonBlock className="w-10 h-10 rounded-full shrink-0" />
            <div className="flex-1 space-y-2">
              <SkeletonBlock className="h-4 w-5/6" />
              <SkeletonBlock className="h-3 w-1/3" />
            </div>
          </div>
        ))}
      </div>
      <SkeletonBlock className="h-10 w-full rounded-full" />
    </div>
  );
}

// Table Skeleton
export function SkeletonTable() {
  return (
    <div className="bg-surface dark:bg-zinc-900 border border-outline-variant dark:border-zinc-800 rounded-xl shadow-level-2 overflow-hidden flex flex-col">
      <div className="p-6 border-b border-outline-variant dark:border-zinc-800 flex justify-between items-center bg-surface-bright dark:bg-zinc-850">
        <SkeletonBlock className="h-5 w-32" />
        <SkeletonBlock className="h-4 w-20" />
      </div>
      <div className="p-4 space-y-4">
        {/* Table Header mock */}
        <div className="grid grid-cols-6 gap-4 pb-2 border-b border-outline-variant dark:border-zinc-800">
          <SkeletonBlock className="h-3 w-12" />
          <SkeletonBlock className="h-3 w-20" />
          <SkeletonBlock className="h-3 w-12" />
          <SkeletonBlock className="h-3 w-16" />
          <SkeletonBlock className="h-3 w-16 mx-auto" />
          <SkeletonBlock className="h-3 w-12 mx-auto" />
        </div>
        {/* Table Rows mock */}
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="grid grid-cols-6 gap-4 py-2 items-center">
            <SkeletonBlock className="h-4 w-16 font-mono" />
            <div className="space-y-1">
              <SkeletonBlock className="h-4 w-28" />
              <SkeletonBlock className="h-3 w-16" />
            </div>
            <SkeletonBlock className="h-4 w-10" />
            <SkeletonBlock className="h-4 w-24" />
            <SkeletonBlock className="h-5 w-16 rounded-full mx-auto" />
            <SkeletonBlock className="h-8 w-16 rounded-full mx-auto" />
          </div>
        ))}
      </div>
    </div>
  );
}

// Marketplace Card Grid Skeleton
export function SkeletonMarketplace({ itemsCount = 6 }) {
  return (
    <div className="flex flex-col gap-8 w-full">
      {/* Header */}
      <div className="space-y-2">
        <SkeletonBlock className="h-8 w-64" />
        <SkeletonBlock className="h-4 w-96" />
      </div>
      
      {/* Body with sidebar filters and cards */}
      <div className="flex flex-col lg:flex-row gap-8">
        {/* Filters Panel Skeleton */}
        <div className="w-full lg:w-80 shrink-0 bg-surface dark:bg-zinc-900 border border-outline-variant dark:border-zinc-800 rounded-xl p-6 space-y-6 h-fit">
          <SkeletonBlock className="h-5 w-24" />
          <div className="space-y-4">
            <div className="space-y-2">
              <SkeletonBlock className="h-3 w-12" />
              <SkeletonBlock className="h-10 w-full rounded-xl" />
            </div>
            <div className="space-y-2">
              <SkeletonBlock className="h-3 w-16" />
              <SkeletonBlock className="h-10 w-full rounded-xl" />
            </div>
            <div className="space-y-2">
              <SkeletonBlock className="h-3 w-20" />
              <SkeletonBlock className="h-2 w-full rounded-full" />
            </div>
          </div>
        </div>

        {/* Listings Grid Skeleton */}
        <div className="flex-grow space-y-6">
          <div className="flex justify-between items-center">
            <SkeletonBlock className="h-4 w-32" />
            <SkeletonBlock className="h-10 w-40 rounded-xl" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {Array.from({ length: itemsCount }).map((_, idx) => (
              <div
                key={idx}
                className="bg-surface dark:bg-zinc-900 border border-outline-variant dark:border-zinc-800 rounded-xl overflow-hidden shadow-sm flex flex-col h-[380px] space-y-4 p-4"
              >
                <SkeletonBlock className="w-full h-40 rounded-lg shrink-0" />
                <div className="flex justify-between">
                  <SkeletonBlock className="h-5 w-16 rounded-full" />
                  <SkeletonBlock className="h-5 w-24 rounded-full" />
                </div>
                <SkeletonBlock className="h-6 w-3/4" />
                <SkeletonBlock className="h-4 w-full" />
                <SkeletonBlock className="h-4 w-5/6" />
                <div className="mt-auto pt-3 border-t border-outline-variant/60 dark:border-zinc-800/60 flex justify-between items-center">
                  <SkeletonBlock className="h-4 w-20" />
                  <SkeletonBlock className="h-9 w-24 rounded-full" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// Complete Full Page Dashboard loading layout
export default function SkeletonDashboard({ type = "admin" }) {
  return (
    <div className="min-h-screen bg-background dark:bg-on-primary-fixed text-on-background flex transition-colors duration-200">
      <SkeletonSidebar />
      <div className="flex-1 flex flex-col min-h-screen ml-64 pt-20">
        <SkeletonHeader />
        <main className="flex-1 w-full max-w-container-max mx-auto px-8 pb-24 pt-8 space-y-8">
          {type === "marketplace" ? (
            <SkeletonMarketplace />
          ) : (
            <>
              {/* Header Info */}
              <div className="space-y-2">
                <SkeletonBlock className="h-8 w-80" />
                <SkeletonBlock className="h-4 w-1/2" />
              </div>

              {/* Stats Bento Cards */}
              <SkeletonStatsCards />

              {/* Layout splits */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-8">
                  <SkeletonVisualArea />
                </div>
                <div className="lg:col-span-4">
                  <SkeletonList title="Syncing activities" />
                </div>
              </div>

              {/* Table section */}
              <SkeletonTable />
            </>
          )}
        </main>
      </div>
    </div>
  );
}
