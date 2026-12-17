"use client";

import { useEffect, useRef, useState } from "react";

const NAME = "Priya"; // change this
const COUNT = 2200;
const CAPTIONS = [
  "A whole galaxy of people…",
  "on a very big planet…",
  "and somehow our stories crossed.",
  "Vaishnavi",
  "Lucky to have you as a friend ✨",
];
const rand = (n = 1) => (Math.random() - 0.5) * 2 * n;

export default function Page() {
  const ref = useRef(null);
  const tap = useRef(() => {});
  const [step, setStep] = useState(0);

  useEffect(() => {
    const c = ref.current;
    const x = c.getContext("2d");
    let W,
      H,
      R,
      frame,
      current = 0,
      rockets = [],
      sparks = [];
    const tilt = { x: 0, y: 0 };
    const dots = Array.from({ length: COUNT }, () => ({
      x: rand(900),
      y: rand(900),
      z: rand(900),
    }));

    const word = () => {
      const o = document.createElement("canvas");
      o.width = 600;
      o.height = 160;
      const g = o.getContext("2d", { willReadFrequently: true });
      g.font = "900 130px system-ui, sans-serif";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText(NAME, 300, 80, 580);
      const data = g.getImageData(0, 0, 600, 160).data;
      const pts = [];
      for (let y = 0; y < 160; y += 3)
        for (let i = 0; i < 600; i += 3)
          if (data[(y * 600 + i) * 4 + 3] > 128)
            pts.push([(i - 300) / 260, (y - 80) / 260]);
      return pts;
    };
    const letters = word();

    const target = (s, i) => {
      const t = i / COUNT;
      if (s === 0) {
        // spiral galaxy
        const r = Math.sqrt(t);
        const a = r * 9 + (i % 3) * 2.094;
        return [Math.cos(a) * r * 1.2, rand(0.06), Math.sin(a) * r * 1.2];
      }
      if (s === 1) {
        // globe
        const y = 1 - 2 * t;
        const r = Math.sqrt(1 - y * y);
        const a = i * 2.39996;
        return [Math.cos(a) * r * 0.85, y * 0.85, Math.sin(a) * r * 0.85];
      }
      if (s === 2) {
        // two intertwined strands
        const a = t * 18 + (i % 2) * Math.PI;
        return [
          Math.cos(a) * 0.5 + rand(0.03),
          t * 2.2 - 1.1,
          Math.sin(a) * 0.5 + rand(0.03),
        ];
      }
      const [px, py] = letters[i % letters.length];
      return [px + rand(0.008), py + rand(0.008), rand(0.05)];
    };

    const morph = (s) =>
      dots.forEach((d, i) => {
        const [a, b, z] = target(s, i);
        d.tx = a * R;
        d.ty = b * R;
        d.tz = z * R;
      });

    const size = () => {
      W = c.width = window.innerWidth;
      H = c.height = window.innerHeight;
      R = Math.min(W * 0.42, H * 0.36);
      morph(Math.min(current, 3));
    };

    tap.current = () => {
      current = (current + 1) % CAPTIONS.length;
      setStep(current);
      morph(Math.min(current, 3));
    };

    const draw = (time) => {
      x.globalCompositeOperation = "source-over";
      x.fillStyle = "rgba(4, 3, 16, 0.35)";
      x.fillRect(0, 0, W, H);
      x.globalCompositeOperation = "lighter";

      // the name faces forward, other shapes spin
      const spin = current < 3 ? time / 3000 : Math.sin(time / 1500) * 0.15;
      const ay = spin + tilt.x;
      const ax = (current === 0 ? 0.6 : 0) + tilt.y;

      dots.forEach((d, i) => {
        d.x += (d.tx - d.x) * 0.05;
        d.y += (d.ty - d.y) * 0.05;
        d.z += (d.tz - d.z) * 0.05;
        const X = d.x * Math.cos(ay) - d.z * Math.sin(ay);
        const Z = d.x * Math.sin(ay) + d.z * Math.cos(ay);
        const Y = d.y * Math.cos(ax) - Z * Math.sin(ax);
        const depth = d.y * Math.sin(ax) + Z * Math.cos(ax);
        const p = 900 / (900 + depth);
        x.fillStyle = `hsl(${190 + (i % 140)}, 100%, ${50 + p * 18}%)`;
        x.fillRect(W / 2 + X * p, H / 2 + Y * p, 2 * p, 2 * p);
      });

      // finale fireworks
      if (current === 4 && Math.random() < 0.05)
        rockets.push({
          x: Math.random() * W,
          y: H,
          top: H * (0.1 + Math.random() * 0.4),
          hue: Math.random() * 360,
        });
      rockets = rockets.filter((r) => {
        r.y -= 9;
        x.fillStyle = `hsl(${r.hue}, 100%, 80%)`;
        x.fillRect(r.x, r.y, 3, 10);
        if (r.y > r.top) return true;
        for (let i = 0; i < 70; i++) {
          const a = Math.random() * 7,
            v = Math.random() * 6;
          sparks.push({
            x: r.x,
            y: r.y,
            vx: Math.cos(a) * v,
            vy: Math.sin(a) * v,
            life: 1,
            hue: r.hue,
          });
        }
        return false;
      });
      sparks = sparks.filter((s) => s.life > 0);
      for (const s of sparks) {
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.06;
        s.life -= 0.015;
        x.fillStyle = `hsla(${s.hue}, 100%, 65%, ${Math.max(0, s.life)})`;
        x.fillRect(s.x, s.y, 3, 3);
      }
      frame = requestAnimationFrame(draw);
    };

    const move = (e) => {
      tilt.x = (e.clientX / W - 0.5) * 1.2;
      tilt.y = (e.clientY / H - 0.5) * 0.8;
      if (current >= 3) tilt.x *= 0.3;
    };

    size();
    frame = requestAnimationFrame(draw);
    window.addEventListener("resize", size);
    window.addEventListener("pointermove", move);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", size);
      window.removeEventListener("pointermove", move);
    };
  }, []);

  const base = {
    position: "fixed",
    left: 0,
    right: 0,
    textAlign: "center",
    color: "#fff",
    fontFamily: "system-ui, sans-serif",
    pointerEvents: "none",
    padding: "0 20px",
  };

  return (
    <main
      onClick={() => tap.current()}
      style={{
        position: "fixed",
        inset: 0,
        background: "#040310",
        cursor: "pointer",
        touchAction: "none",
      }}
    >
      <canvas
        ref={ref}
        style={{ display: "block", width: "100%", height: "100%" }}
      />
      <h1
        aria-live="polite"
        style={{ ...base, top: "8%", fontSize: "clamp(1.3rem, 5vw, 2.4rem)" }}
      >
        {step === 3 ? "This one is for you" : CAPTIONS[step]}
      </h1>
      <p style={{ ...base, bottom: "5%", opacity: 0.6 }}>
        {step === 4 ? "Tap to replay" : "Tap to continue"}
      </p>
    </main>
  );
}
