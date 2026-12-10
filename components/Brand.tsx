export function Mark({ color }: { color?: string }) {
  return (
    <img src="/brand/switch-mark.png" alt="" width="39" height="39"
      className="brand-mark" style={{ backgroundColor: color }} />
  );
}

export function Brand({ color }: { color?: string }) {
  return <div className="brand"><Mark color={color} /><span>Moral Twin</span></div>;
}

export function Arrow() {
  return <svg width="28" height="24" viewBox="0 0 28 24" fill="none" aria-hidden="true"><path d="M2 12h23M16 3l9 9-9 9" stroke="currentColor" strokeWidth="2" /></svg>;
}

export function LeverIcon() {
  return <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M2 13h11M5 12l5-8" stroke="currentColor" strokeWidth="2"/><circle cx="11" cy="3" r="2.5" fill="currentColor"/></svg>;
}
