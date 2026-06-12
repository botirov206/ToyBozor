interface PlatformStatsSectionProps {
  hallsTotal: number;
  districtsTotal: number;
}

export default function PlatformStatsSection({ hallsTotal, districtsTotal }: PlatformStatsSectionProps) {
  const stats = [
    { value: `${hallsTotal}+`, label: "To'yxona" },
    { value: `${districtsTotal}+`, label: "Tuman" },
    { value: "100%", label: "Onlayn bron" },
    { value: "24/7", label: "Qo'llab-quvvatlash" },
  ];

  return (
    <section className="bg-rose-600 py-14">
      <div className="max-w-6xl mx-auto px-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center text-white">
          {stats.map((s) => (
            <div key={s.label}>
              <div className="text-4xl font-black mb-1">{s.value}</div>
              <div className="text-rose-200 text-sm font-medium">{s.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
