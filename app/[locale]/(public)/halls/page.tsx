import { getTranslations } from "next-intl/server";
import { prisma } from "@/lib/prisma";
import PublicNavbar from "@/components/layout/PublicNavbar";
import HallFilters from "@/components/halls/HallFilters";
import HallCard from "@/components/halls/HallCard";
import Footer from "@/components/landing/Footer";

interface SearchParams {
  search?: string;
  districtId?: string;
  sortBy?: string;
  order?: string;
  minCapacity?: string;
}

export default async function HallsListingPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const t = await getTranslations("home");
  const sp = await searchParams;

  const halls = await prisma.hall.findMany({
    where: {
      status: "APPROVED",
      ...(sp.search && { name: { contains: sp.search, mode: "insensitive" } }),
      ...(sp.districtId && { districtId: sp.districtId }),
      ...(sp.minCapacity && { capacity: { gte: parseInt(sp.minCapacity) } }),
    },
    orderBy: {
      [(sp.sortBy as string) || "createdAt"]: (sp.order as "asc" | "desc") || "desc",
    },
    include: {
      district: true,
      photos: true,
      bookings: { select: { date: true, status: true } },
    },
  });

  const districts = await prisma.district.findMany({ orderBy: { name: "asc" } });

  return (
    <>
      <PublicNavbar />
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Barcha to&apos;yxonalar</h1>
          <p className="text-gray-500">{t("subtitle")}</p>
        </div>

        <HallFilters districts={districts} />

        {halls.length === 0 ? (
          <div className="text-center py-16 text-gray-400 text-lg">{t("noResults")}</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
            {halls.map((hall) => (
              <HallCard key={hall.id} hall={hall} />
            ))}
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
