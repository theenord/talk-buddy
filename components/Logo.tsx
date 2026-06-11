/** Talk Buddy logo mark — a rounded speech bubble with a smile. */
export function Logo({ size = 36 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M32 6C17.6 6 6 15.8 6 28c0 7.4 4.3 13.9 10.9 17.9-.3 3.3-1.5 6.6-4 9.4-.5.6 0 1.6.8 1.5 5.3-.7 9.8-2.9 13.1-5.4 1.7.3 3.4.5 5.2.5 14.4 0 26-9.8 26-22S46.4 6 32 6z"
        fill="#FF8A65"
      />
      <circle cx="23" cy="25" r="3.2" fill="#4A3F38" />
      <circle cx="41" cy="25" r="3.2" fill="#4A3F38" />
      <path
        d="M22 33.5c2.6 3.6 6.1 5.5 10 5.5s7.4-1.9 10-5.5"
        fill="none"
        stroke="#4A3F38"
        strokeWidth="3.4"
        strokeLinecap="round"
      />
    </svg>
  );
}
