type Props = {
  width: number | string;
  height: number | string;
};

export function ImagePlaceholder({ width, height }: Props) {
  return (
    <div
      style={{
        width,
        height,
        background: '#f0f0f0',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 4,
      }}
    >
      <svg
        width="40"
        height="36"
        viewBox="0 0 40 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect x="1" y="1" width="38" height="34" rx="2" stroke="#bfbfbf" strokeWidth="2" />
        <circle cx="13" cy="13" r="4" stroke="#bfbfbf" strokeWidth="2" />
        <path
          d="M1 26L12 16L20 24L27 17L39 28"
          stroke="#bfbfbf"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}
