export default function AuthFormSkeleton() {
  return (
    <div
      role="status"
      aria-label="Cargando formulario de autenticación"
      className="min-h-screen flex items-center justify-center bg-[#F8F8F8] px-4 py-8"
    >
      <div className="w-full max-w-[480px] bg-white rounded-[28px] p-8 sm:p-12 shadow-[0_18px_80px_rgba(0,0,0,0.08)] space-y-6 animate-pulse">
        <div className="space-y-3 text-center">
          <div className="h-7 w-44 rounded-xl bg-neutral-200 mx-auto" />
          <div className="h-4 w-64 rounded-lg bg-neutral-100 mx-auto" />
        </div>
        <div className="space-y-4 pt-2">
          <div className="h-[52px] w-full rounded-[22px] bg-neutral-100" />
          <div className="h-[52px] w-full rounded-[22px] bg-neutral-100" />
        </div>
        <div className="h-11 w-52 rounded-2xl bg-[#FE6E3C]/30 mx-auto" />
      </div>
    </div>
  );
}
