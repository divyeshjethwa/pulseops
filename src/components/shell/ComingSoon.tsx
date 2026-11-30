export default function ComingSoon({ what }: { what: string }) {
  return (
    <div className="mt-6 rounded-xl border border-[#26262a] bg-[#111113] px-6 py-12 text-center">
      <p className="text-[15px] font-medium text-white">Coming soon</p>
      <p className="mt-2 text-[14px] text-zinc-400">{what}</p>
    </div>
  );
}
