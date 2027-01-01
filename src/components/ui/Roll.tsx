/** A label whose letters roll over on hover. The motion is CSS; see `.roll`. */
export default function Roll({ text }: { text: string }) {
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden translate="no" className="roll">
        {Array.from(text).map((c, i) => (
          <span key={i} data-c={c} style={{ '--i': i } as React.CSSProperties}>
            {c}
          </span>
        ))}
      </span>
    </>
  );
}
