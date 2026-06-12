// Drifting embers/fireflies — pure CSS animation, deterministic positions.
const SPOTS = [
  { left: '12%', top: '30%', d: '0s', s: 5 },
  { left: '24%', top: '62%', d: '1.4s', s: 4 },
  { left: '38%', top: '20%', d: '2.1s', s: 6 },
  { left: '52%', top: '48%', d: '0.7s', s: 4 },
  { left: '63%', top: '70%', d: '3.2s', s: 5 },
  { left: '74%', top: '28%', d: '1.9s', s: 6 },
  { left: '85%', top: '55%', d: '2.6s', s: 4 },
  { left: '46%', top: '78%', d: '3.8s', s: 5 },
  { left: '18%', top: '82%', d: '2.9s', s: 4 },
  { left: '90%', top: '38%', d: '0.4s', s: 5 },
]

export function Fireflies() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {SPOTS.map((p, i) => (
        <span
          key={i}
          className="absolute rounded-full"
          style={{
            left: p.left,
            top: p.top,
            width: p.s,
            height: p.s,
            background: 'radial-gradient(circle, #f4dd9a 0%, rgba(244,221,154,0) 70%)',
            boxShadow: '0 0 8px 2px rgba(244,221,154,0.6)',
            animation: `float-firefly ${6 + (i % 4)}s ease-in-out ${p.d} infinite`,
          }}
        />
      ))}
    </div>
  )
}
