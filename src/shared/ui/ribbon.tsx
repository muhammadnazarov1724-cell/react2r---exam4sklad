// Decorative contour lines, independent of the financial data.
export function Ribbon() {
  return (
    <svg
      aria-hidden
      className="ribbon"
      viewBox="0 0 600 300"
      preserveAspectRatio="none"
      fill="none"
    >
      {Array.from({ length: 46 }, (_, i) => (
        <path
          key={i}
          stroke="currentColor"
          strokeWidth="1.1"
          d={`M-10 ${320 - i * 4} C220 ${380 - i * 8} 280 ${-180 + i * 12} 625 ${110 - i * 3}`}
        />
      ))}
    </svg>
  );
}
