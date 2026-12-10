const TONES = {
  light: {
    track: "absolute inset-x-0 top-0 h-px bg-line",
    rule: "process-rule absolute inset-x-0 top-0 h-px bg-linear-to-r from-brand-500 via-brand-400/60 to-transparent",
  },
  dark: {
    track: "absolute inset-x-0 top-0 h-px bg-white/10",
    rule: "process-rule absolute inset-x-0 top-0 h-px bg-linear-to-r from-brand-400 to-transparent",
  },
} as const;

export function RevealRule({ tone = "light" }: { tone?: keyof typeof TONES }) {
  return (
    <>
      <span aria-hidden className={TONES[tone].track} />
      <span aria-hidden className={TONES[tone].rule} />
    </>
  );
}
