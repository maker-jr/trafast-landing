/**
 * The two speakers either side of a scene. Each shows only its latest line,
 * keyed so a new line plays its entrance and an old one never lingers.
 */
export type Line = { k: string; t: string };

export function Say({
  who,
  lines,
  className,
}: {
  who: string;
  lines: Line[];
  className: string;
}) {
  return (
    <div className={className}>
      {lines.length > 0 && <small>{who}</small>}
      {lines.map((l) => (
        <span key={l.k}>{l.t}</span>
      ))}
    </div>
  );
}

/** The latest line whose start the progress has passed. */
// eslint-disable-next-line react-refresh/only-export-components
export function latest(p: number, script: [number, string][]): Line[] {
  const x = script.filter((l) => p >= l[0]).pop();
  return x ? [{ k: String(x[0]), t: x[1] }] : [];
}
