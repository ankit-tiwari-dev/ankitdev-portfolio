const BRANCH = (() => {
  const cx = 100;
  const cy = 82;
  const r = 64;
  const rad = (d: number) => (d * Math.PI) / 180;
  const at = (d: number) => [cx + r * Math.cos(rad(d)), cy + r * Math.sin(rad(d))] as const;
  const [x0, y0] = at(98);
  const [x1, y1] = at(258);
  const stem = `M${x0.toFixed(1)} ${y0.toFixed(1)} A${r} ${r} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`;
  const leaves: string[] = [];
  for (let d = 108, i = 0; d <= 250; d += 14, i++) {
    const [x, y] = at(d);
    const tangent = d + 90;
    const tilt = i % 2 ? 38 : -38;
    const size = 1 - (d - 108) / 400;
    leaves.push(`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(tangent + tilt).toFixed(0)}) scale(${size.toFixed(2)})`);
  }
  return { stem, leaves, berry: at(262) };
})();

export function LaurelWreath() {
  const side = (mirror: boolean) => (
    <g transform={mirror ? 'translate(200 0) scale(-1 1)' : undefined}>
      <path className="stem" d={BRANCH.stem} pathLength={1} />
      {BRANCH.leaves.map((t, i) => (
        <path key={i} className="leaf" transform={t} d="M0 0 Q11 -6.5 23 0 Q11 6.5 0 0Z" />
      ))}
      <circle className="leaf" cx={BRANCH.berry[0]} cy={BRANCH.berry[1]} r={2.6} />
    </g>
  );

  return (
    <svg viewBox="0 0 200 165" aria-hidden="true">
      {side(false)}
      {side(true)}
      <path className="stem" d="M86 152 Q100 144 114 152" pathLength={1} />
    </svg>
  );
}
