// A product window drawn in the site's UI style: what a product screenshot slot looks like before
// the real one arrives. Used on the lit sage panels of the ventures pages.
export default function AppWindow({ className = '' }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`rounded-xl border border-[#e1e3de]/[0.12] bg-[#1c1d20] shadow-[0_24px_48px_-24px_rgb(20_30_18/0.55)] ${className}`}>
      <div className="flex items-center gap-1.5 border-b border-[#e1e3de]/[0.08] px-3 py-2.5">
        <span className="h-2 w-2 rounded-full bg-[#e1e3de]/15" />
        <span className="h-2 w-2 rounded-full bg-[#e1e3de]/15" />
        <span className="h-2 w-2 rounded-full bg-[#e1e3de]/15" />
      </div>
      <div className="grid grid-cols-[30%_1fr] gap-3 p-3">
        <div className="flex flex-col gap-2">
          <span className="h-2 w-4/5 rounded-full bg-[#7fbf8e]/50" />
          <span className="h-2 w-3/5 rounded-full bg-[#e1e3de]/12" />
          <span className="h-2 w-2/3 rounded-full bg-[#e1e3de]/12" />
          <span className="h-2 w-1/2 rounded-full bg-[#e1e3de]/12" />
        </div>
        <div className="flex flex-col gap-2.5">
          <span className="h-2.5 w-2/5 rounded-full bg-[#e1e3de]/25" />
          <div className="grid grid-cols-3 gap-2">
            <span className="h-10 rounded-md bg-[#e1e3de]/[0.06] border border-[#e1e3de]/[0.06]" />
            <span className="h-10 rounded-md bg-[#7fbf8e]/[0.14] border border-[#7fbf8e]/25" />
            <span className="h-10 rounded-md bg-[#e1e3de]/[0.06] border border-[#e1e3de]/[0.06]" />
          </div>
          <span className="h-14 rounded-md bg-[#e1e3de]/[0.04] border border-[#e1e3de]/[0.06]" />
        </div>
      </div>
    </div>
  );
}
