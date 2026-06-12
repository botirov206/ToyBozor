import Link from "next/link";
import type { Hall, District, HallPhoto, Booking } from "@prisma/client";
import HallCard from "@/components/halls/HallCard";

type FeaturedHall = Hall & {
  district: District;
  photos: HallPhoto[];
  bookings: Pick<Booking, "date" | "status">[];
};

export default function FeaturedHallsSection({
  halls,
  locale,
}: {
  halls: FeaturedHall[];
  locale: string;
}) {
  if (halls.length === 0) return null;

  return (
    <section className="py-20 px-4 bg-gray-50">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-end justify-between mb-10">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Mashhur to&apos;yxonalar</h2>
            <p className="text-gray-500">Mijozlar eng ko&apos;p tanlagan joylar</p>
          </div>
          <Link
            href={`/${locale}/halls`}
            className="hidden sm:flex items-center gap-1 text-rose-600 font-medium hover:underline text-sm"
          >
            Barchasini ko&apos;rish →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {halls.map((hall) => (
            <HallCard key={hall.id} hall={hall} />
          ))}
        </div>

        <div className="text-center mt-8 sm:hidden">
          <Link
            href={`/${locale}/halls`}
            className="inline-flex items-center gap-1 text-rose-600 font-medium hover:underline text-sm"
          >
            Barchasini ko&apos;rish →
          </Link>
        </div>
      </div>
    </section>
  );
}
