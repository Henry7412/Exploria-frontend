export default function RootLoading() {
  return (
    <div className="min-h-screen bg-[#FAF9F7] px-4 sm:px-6 lg:px-10 py-12">
      <div className="max-w-[1280px] mx-auto space-y-8 animate-pulse">
        <div className="h-12 w-48 rounded-2xl bg-neutral-200/80" />
        <div className="h-[340px] w-full rounded-[32px] bg-neutral-200/70" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="h-44 rounded-3xl bg-neutral-200/70" />
          <div className="h-44 rounded-3xl bg-neutral-200/70" />
          <div className="h-44 rounded-3xl bg-neutral-200/70" />
        </div>
      </div>
    </div>
  );
}
