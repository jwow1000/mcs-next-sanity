/** Drifting paper grain. Fills the nearest positioned parent. */
export default function PaperBackground() {
  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 -z-10 overflow-hidden bg-white"
    >
      <div className="size-full bg-[url(/worli-newspaper-archive/paper.jpg)] bg-cover opacity-20">
        <video
          autoPlay
          loop
          muted
          playsInline
          className="size-full object-cover motion-reduce:hidden"
        >
          <source src="/worli-newspaper-archive/paper.mp4" type="video/mp4" />
        </video>
      </div>
    </div>
  );
}
