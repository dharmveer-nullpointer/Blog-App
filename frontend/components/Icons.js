export function Icon({ name, size = 18, ...props }) {
  const shapes = {
    search: (
      <>
        <circle cx="10.7" cy="10.7" r="6.7" />
        <path d="m16 16 4.5 4.5" />
      </>
    ),
    bookmark: <path d="M6.5 4.5h11v16L12 17l-5.5 3.5z" />,
    arrow: (
      <>
        <path d="M4 12h15m-6-6 6 6-6 6" />
      </>
    ),
    upRight: <path d="M6 18 18 6M6 6h12v12" />,
    down: <path d="m7 10 5 5 5-5" />,
    back: <path d="M20 12H4m6-6-6 6 6 6" />,
    clock: (
      <>
        <circle cx="12" cy="12" r="8.5" />
        <path d="M12 7.1v5.3l3.5 2" />
      </>
    ),
    sparkle: (
      <>
        <path
          d="m12 2 2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z"
          fill="currentColor"
          stroke="none"
        />
      </>
    ),
    pen: (
      <>
        <path d="m5 15.5-.8 4.3 4.3-.9L20 7.4 16.6 4zM14.3 6.3l3.4 3.4" />
      </>
    ),
    sort: (
      <>
        <path d="M5 5h13M5 10h9M5 15h5m8-4v9m-3-3 3 3 3-3" />
      </>
    ),
    close: <path d="m6 6 12 12M18 6 6 18" />,
    menu: <path d="M4 7h16M4 12h16M4 17h16" />,
    plus: <path d="M12 4v16M4 12h16" />,
    grid: (
      <>
        <rect x="3.5" y="3.5" width="6" height="6" rx="1" />
        <rect x="14.5" y="3.5" width="6" height="6" rx="1" />
        <rect x="3.5" y="14.5" width="6" height="6" rx="1" />
        <rect x="14.5" y="14.5" width="6" height="6" rx="1" />
      </>
    ),
    eye: (
      <>
        <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
        <circle cx="12" cy="12" r="2.5" />
      </>
    ),
    upload: <path d="M12 16V3m-5 5 5-5 5 5M4 16v4h16v-4" />,
    logout: (
      <>
        <path d="M10 4H4v16h6m-1-8h12m-5-5 5 5-5 5" />
      </>
    ),
    check: <path d="m4 12 5 5L20 6" />,
    lock: (
      <>
        <rect x="5" y="10" width="14" height="11" rx="2" />
        <path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3" />
      </>
    ),
    layers: (
      <>
        <path d="m12 3 9 5-9 5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5" />
      </>
    ),
    list: (
      <>
        <path d="M8 6h13M8 12h13M8 18h13M3 6h.1M3 12h.1M3 18h.1" />
      </>
    ),
  };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {shapes[name]}
    </svg>
  );
}
export function Mark() {
  return (
    <svg
      className="brand-mark"
      width="35"
      height="35"
      viewBox="0 0 36 36"
      aria-hidden="true"
    >
      <path fill="#7696ff" d="m17.8 1.7 15.6 8.1-15.5 8.3L2.4 10z" />
      <path fill="#4b76ff" d="m3 14.2 14.9 7.9 15-8v5l-15 8.2L3 19.4z" />
      <path fill="#3561f4" d="m3 23.2 14.9 7.9 15-8v4.8l-15 8.1L3 28.1z" />
    </svg>
  );
}
