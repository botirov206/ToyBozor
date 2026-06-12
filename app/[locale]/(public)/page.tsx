import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getLocale } from "next-intl/server";
import PublicNavbar from "@/components/layout/PublicNavbar";
import HeroSection from "@/components/landing/HeroSection";
import HowItWorksSection from "@/components/landing/HowItWorksSection";
import PlatformStatsSection from "@/components/landing/PlatformStatsSection";
import FeaturedHallsSection from "@/components/landing/FeaturedHallsSection";
import OwnerCTABanner from "@/components/landing/OwnerCTABanner";
import Footer from "@/components/landing/Footer";
import SmoothScroll from "@/components/shared/SmoothScroll";

export default async function HomePage() {
  const session = await auth();
  const locale = await getLocale();
  const showCTA = !session || session.user.role === "USER";

  const [districts, hallsTotal, featuredHalls] = await Promise.all([
    prisma.district.findMany({ orderBy: { name: "asc" } }),
    prisma.hall.count({ where: { status: "APPROVED" } }),
    prisma.hall.findMany({
      where: { status: "APPROVED" },
      orderBy: { createdAt: "desc" },
      take: 6,
      include: {
        district: true,
        photos: true,
        bookings: { select: { date: true, status: true } },
      },
    }),
  ]);

  const districtsTotal = districts.length;

  return (
    <>
      <SmoothScroll />
      <PublicNavbar />
      <main>
        <HeroSection districts={districts} />
        <HowItWorksSection />
        <PlatformStatsSection hallsTotal={hallsTotal} districtsTotal={districtsTotal} />
        <FeaturedHallsSection halls={featuredHalls} locale={locale} />
        <OwnerCTABanner showCTA={showCTA} locale={locale} />
      </main>
      <Footer />
    </>
  );
}
