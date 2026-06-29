import { useEffect, useRef } from "react";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  phase: number;
  phaseSpeed: number;
  amplitude: number;
}

export default function QuantumBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    // Initialize quantum particles
    const particleCount = Math.min(45, Math.floor((width * height) / 35000));
    const particles: Particle[] = [];

    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.28,
        vy: (Math.random() - 0.5) * 0.28,
        radius: Math.random() * 2 + 1,
        phase: Math.random() * Math.PI * 2,
        phaseSpeed: 0.005 + Math.random() * 0.015,
        amplitude: Math.random() * 1.5 + 0.5,
      });
    }

    // Handle Resize using ResizeObserver or standard event
    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener("resize", handleResize);

    // Animation Loop
    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // Create a very subtle global quantum grid representation
      ctx.strokeStyle = "rgba(74, 144, 164, 0.015)";
      ctx.lineWidth = 0.5;
      const gridSize = 100;
      for (let x = 0; x < width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Update and draw particles
      particles.forEach((p) => {
        // Move with quantum wave perturbation
        p.phase += p.phaseSpeed;
        const waveX = Math.sin(p.phase) * p.amplitude * 0.15;
        const waveY = Math.cos(p.phase) * p.amplitude * 0.15;

        p.x += p.vx + waveX;
        p.y += p.vy + waveY;

        // Bounce off walls smoothly
        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        // Keep inside bounds
        p.x = Math.max(0, Math.min(width, p.x));
        p.y = Math.max(0, Math.min(height, p.y));

        // Draw quantum particle probability cloud (glow)
        const pulseRadius = p.radius * (1 + Math.sin(p.phase) * 0.3);
        
        ctx.beginPath();
        const gradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, pulseRadius * 6);
        gradient.addColorStop(0, "rgba(93, 202, 165, 0.15)");
        gradient.addColorStop(0.3, "rgba(74, 144, 164, 0.05)");
        gradient.addColorStop(1, "rgba(0, 0, 0, 0)");
        
        ctx.fillStyle = gradient;
        ctx.arc(p.x, p.y, pulseRadius * 6, 0, Math.PI * 2);
        ctx.fill();

        // Draw solid quantum core
        ctx.beginPath();
        ctx.fillStyle = "rgba(127, 119, 221, 0.35)";
        ctx.arc(p.x, p.y, pulseRadius, 0, Math.PI * 2);
        ctx.fill();
      });

      // Draw quantum entanglement lines (connections between nearby particles)
      const maxDistance = 140;
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const p1 = particles[i];
          const p2 = particles[j];

          const dx = p1.x - p2.x;
          const dy = p1.y - p2.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < maxDistance) {
            // Entanglement alpha proportional to distance
            const alpha = (1 - dist / maxDistance) * 0.09;
            
            ctx.beginPath();
            const grad = ctx.createLinearGradient(p1.x, p1.y, p2.x, p2.y);
            grad.addColorStop(0, `rgba(93, 202, 165, ${alpha})`);
            grad.addColorStop(0.5, `rgba(74, 144, 164, ${alpha * 0.7})`);
            grad.addColorStop(1, `rgba(127, 119, 221, ${alpha})`);

            ctx.strokeStyle = grad;
            ctx.lineWidth = 0.6;
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();

            // Draw a tiny energy pulse traveling between them occasionally
            const pulseTime = (Date.now() * 0.0005) % 1;
            if (dist < maxDistance * 0.6 && Math.sin(p1.phase + i) > 0.8) {
              const pulseX = p1.x + dx * -pulseTime;
              const pulseY = p1.y + dy * -pulseTime;
              ctx.beginPath();
              ctx.fillStyle = `rgba(216, 152, 90, ${alpha * 1.5})`;
              ctx.arc(pulseX, pulseY, 1.2, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0 opacity-45"
      style={{ mixBlendMode: "screen" }}
      id="quantum-bg-canvas"
    />
  );
}
