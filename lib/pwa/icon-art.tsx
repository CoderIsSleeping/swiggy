/**
 * App icon artwork for ImageResponse: the white graduation cap (Lucide paths) on Swiggy
 * orange. `padding` shrinks the cap for maskable icons, whose edges the OS may crop.
 */
export const IconArt = ({ size, padding = 0.18 }: { size: number; padding?: number }) => {
  const capSize = Math.round(size * (1 - padding * 2));
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(135deg, #ff5200 0%, #ff8a3d 100%)",
      }}
    >
      <svg
        width={capSize}
        height={capSize}
        viewBox="0 0 24 24"
        fill="none"
        stroke="white"
        strokeWidth={2.25}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z" />
        <path d="M22 10v6" />
        <path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5" />
      </svg>
    </div>
  );
};
