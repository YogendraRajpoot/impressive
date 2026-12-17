"use client";

import { useEffect, useRef } from "react";

// Personalise: keep each line short
const SCENES = [
  "Hey Vaishnavi",
  "Some people",
  "just bring",
  "a little extra smile",
  "wherever they go",
  "You're one of them",
  "PHOTO",
  "★",
];
const PHOTO = "/photo.jpg"; // put her picture in the public folder

export default function Page() {
  const ref = useRef(null);

  useEffect(() => {
    const c = ref.current;
    const x = c.getContext("2d");
    const mouse = { x: -999, y: -999 };
    let W,
      H,
      dots = [],
      scene = 0,
      frame,
      timer;

    const img = new Image();

    // Draw the word off screen, then use its pixels as targets
    const shape = () => {
      const off = document.createElement("canvas");
      off.width = W;
      off.height = H;
      const o = off.getContext("2d", { willReadFrequently: true });
      const text = SCENES[scene];
      if (text === "PHOTO") return photo(o);
      o.font = "900 100px system-ui, sans-serif";
      const size = Math.min(
        (100 * W * 0.88) / o.measureText(text).width,
        H * 0.4,
      );
      o.font = `900 ${size}px system-ui, sans-serif`;
      o.textAlign = "center";
      o.textBaseline = "middle";
      o.fillText(text, W / 2, H / 2);
      const data = o.getImageData(0, 0, W, H).data;
      const gap = Math.max(4, Math.round(W / 220));
      const targets = [];
      for (let y = 0; y < H; y += gap)
        for (let px = 0; px < W; px += gap)
          if (data[(y * W + px) * 4 + 3] > 128) targets.push([px, y]);

      place(targets);
    };

    const photo = (o) => {
      const k = Math.min((W * 0.9) / img.width, (H * 0.8) / img.height);
      const w = img.width * k;
      const h = img.height * k;
      const left = (W - w) / 2;
      const top = (H - h) / 2;
      o.drawImage(img, left, top, w, h);
      const data = o.getImageData(0, 0, W, H).data;
      const gap = Math.max(3, Math.round(w / 100));
      const targets = [];
      for (let y = Math.ceil(top); y < top + h; y += gap)
        for (let px = Math.ceil(left); px < left + w; px += gap) {
          const n = (y * W + px) * 4;
          targets.push([
            px,
            y,
            `rgb(${data[n]}, ${data[n + 1]}, ${data[n + 2]})`,
            gap,
          ]);
        }
      place(targets);
    };

    const place = (targets) => {
      dots = targets.map(([tx, ty, color, s], i) => {
        const d = dots[i] || {
          x: Math.random() * W,
          y: Math.random() * H,
          vx: 0,
          vy: 0,
        };
        return {
          ...d,
          tx,
          ty,
          color: color || `hsl(${(tx / W) * 160 + 260}, 100%, 70%)`,
          s: s || 3,
        };
      });
    };

    const burst = () => {
      for (const d of dots) {
        d.vx += (Math.random() - 0.5) * 40;
        d.vy += (Math.random() - 0.5) * 40;
      }
    };

    const next = () => {
      clearTimeout(timer);
      burst();
      scene = (scene + 1) % SCENES.length;
      if (SCENES[scene] === "PHOTO" && !img.naturalWidth) scene += 1; // no photo found
      shape();
      timer = setTimeout(next, SCENES[scene] === "PHOTO" ? 7000 : 3500);
    };

    const size = () => {
      W = c.width = window.innerWidth;
      H = c.height = window.innerHeight;
      shape();
    };

    const draw = () => {
      x.fillStyle = "rgba(8, 5, 24, 0.28)"; // leaves glowing trails
      x.fillRect(0, 0, W, H);
      for (const d of dots) {
        const dx = d.x - mouse.x;
        const dy = d.y - mouse.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 90 && dist > 0) {
          d.vx += (dx / dist) * 4;
          d.vy += (dy / dist) * 4;
        }
        d.vx = (d.vx + (d.tx - d.x) * 0.02) * 0.86;
        d.vy = (d.vy + (d.ty - d.y) * 0.02) * 0.86;
        d.x += d.vx;
        d.y += d.vy;
        x.fillStyle = d.color;
        x.fillRect(d.x, d.y, d.s, d.s);
      }
      frame = requestAnimationFrame(draw);
    };

    const move = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };
    const leave = () => {
      mouse.x = mouse.y = -999;
    };

    img.src = PHOTO;
    size();
    draw();
    timer = setTimeout(next, 3500);
    window.addEventListener("resize", size);
    c.addEventListener("pointermove", move);
    c.addEventListener("pointerup", leave);
    c.addEventListener("pointerleave", leave);
    c.addEventListener("pointerdown", next);

    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      window.removeEventListener("resize", size);
      c.removeEventListener("pointermove", move);
      c.removeEventListener("pointerup", leave);
      c.removeEventListener("pointerleave", leave);
      c.removeEventListener("pointerdown", next);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-label={SCENES.filter((t) => t !== "PHOTO").join(" ")}
      style={{
        position: "fixed",
        inset: 0,
        width: "100%",
        height: "100%",
        background: "#080518",
        touchAction: "none",
      }}
    />
  );
}
