export function FilmBackdrop() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      <div className="absolute inset-0 bg-grid-light mask-[radial-gradient(ellipse_80%_70%_at_50%_60%,black,transparent)]" />
      <div className="absolute -bottom-1/3 left-1/2 h-[70%] w-[90%] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(24_152_208/0.07),transparent)]" />
    </div>
  );
}
