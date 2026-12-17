interface StarHeaderProps {
  hint: string;
}

export default function StarHeader({ hint }: StarHeaderProps) {
  return (
    <header className="star-header">
      <h1>I made you a sky</h1>
      <p aria-live="polite">{hint}</p>
    </header>
  );
}
