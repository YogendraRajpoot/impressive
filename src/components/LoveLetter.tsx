interface LoveLetterProps {
  visible: boolean;
  onAgain: () => void;
}

export default function LoveLetter({
  visible,
  onAgain,
}: LoveLetterProps) {
  return (
    <section
      className={`love-letter ${visible ? "on" : ""}`}
      aria-live="polite"
      aria-hidden={!visible}
      inert={!visible}
    >
      <p><em>For you, my favourite person</em></p>
      <p>
        There are more stars than anyone can count, and I would still rather
        look at you.
      </p>
      <p>
        You make ordinary days feel like something I want to remember. Thank
        you for your laugh, your patience with me, and for being here.
      </p>
      <p>I love you.</p>
      <button type="button" className="star-button" onClick={onAgain}>
        Light it again
      </button>
    </section>
  );
}
