"use client";

import { useState } from "react";

// Personalise these
const NAME = "Superstar";
const CARDS = [
  ["🎧", "Playlist energy", "You always know what the mood needs."],
  ["🧠", "Brain", "Your advice is annoyingly good."],
  ["😂", "Laugh", "It makes bad jokes worth telling."],
  ["🛟", "Backup", "You show up when it counts."],
  ["🍕", "Food rule", "You may steal one bite. Only one."],
  ["🏆", "Verdict", "Certified top-tier friend."],
];
const COLORS = ["#ff5d8f", "#ffd23f", "#3ddc97", "#4cc9f0", "#b388ff"];

export default function Page() {
  const [open, setOpen] = useState(false);
  const [flipped, setFlipped] = useState([]);
  const [confetti, setConfetti] = useState([]);

  const burst = () =>
    setConfetti(
      Array.from({ length: 80 }, (_, i) => ({
        id: `${Date.now()}-${i}`,
        left: Math.random() * 100,
        delay: Math.random() * 0.8,
        time: 2 + Math.random() * 2,
        color: COLORS[i % COLORS.length],
      })),
    );

  const flip = (i) => {
    if (flipped.includes(i)) return;
    const next = [...flipped, i];
    setFlipped(next);
    if (next.length === CARDS.length) burst();
  };

  return (
    <main>
      {confetti.map((c) => (
        <i
          key={c.id}
          style={{
            left: `${c.left}%`,
            background: c.color,
            animationDelay: `${c.delay}s`,
            animationDuration: `${c.time}s`,
          }}
        />
      ))}

      {!open ? (
        <>
          <h1>Hey {NAME}, you’ve got a delivery</h1>
          <button
            className="gift"
            aria-label="Open the gift"
            onClick={() => {
              setOpen(true);
              burst();
            }}
          >
            🎁
          </button>
          <p>Tap the box to open it.</p>
        </>
      ) : (
        <>
          <h1>Official Friend Awards</h1>
          <p>
            {flipped.length === CARDS.length
              ? `All unlocked. Thanks for being a great friend, ${NAME}!`
              : `Flip the cards: ${flipped.length}/${CARDS.length}`}
          </p>
          <div className="grid">
            {CARDS.map(([icon, title, text], i) => (
              <button key={title} className="card" onClick={() => flip(i)}>
                <span>{icon}</span>
                <b>{title}</b>
                <small>{flipped.includes(i) ? text : "Tap to reveal"}</small>
              </button>
            ))}
          </div>
        </>
      )}

      <style jsx global>{`
        body {
          margin: 0;
          background: #1d1340;
          color: #fff;
          font-family: system-ui, sans-serif;
        }
        main {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 24px;
          box-sizing: border-box;
          text-align: center;
          overflow: hidden;
        }
        h1 {
          font-size: clamp(1.8rem, 6vw, 3rem);
          margin: 0 0 16px;
        }
        button {
          font: inherit;
          color: inherit;
          cursor: pointer;
          border: 0;
        }
        .gift {
          background: none;
          font-size: 9rem;
          animation: wiggle 1.4s infinite;
        }
        .grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
          gap: 14px;
          width: 100%;
          max-width: 640px;
        }
        .card {
          background: #322466;
          border-radius: 18px;
          padding: 20px 12px;
          min-height: 150px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
          transition: transform 0.2s;
        }
        .card:hover {
          transform: translateY(-4px);
        }
        .card span {
          font-size: 2.4rem;
        }
        i {
          position: fixed;
          top: -12px;
          width: 8px;
          height: 14px;
          pointer-events: none;
          animation: fall linear forwards;
        }
        @keyframes fall {
          to {
            transform: translateY(110vh) rotate(720deg);
          }
        }
        @keyframes wiggle {
          0%,
          70%,
          100% {
            transform: rotate(0);
          }
          80% {
            transform: rotate(-9deg);
          }
          90% {
            transform: rotate(9deg);
          }
        }
      `}</style>
    </main>
  );
}
