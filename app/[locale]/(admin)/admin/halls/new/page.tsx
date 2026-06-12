import { prisma } from "@/lib/prisma";
import HallForm from "@/components/halls/HallForm";
import { getLocale, getTranslations } from "next-intl/server";
import DashboardPageHeader from "@/components/shared/DashboardPageHeader";

export default async function AdminNewHallPage() {
  const locale = await getLocale();
  const t = await getTranslations("admin");
  const districts = await prisma.district.findMany({ orderBy: { name: "asc" } });

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title={t("addHall")}
        breadcrumbs={[
          { label: t("halls"), href: `/${locale}/admin/halls` },
          { label: t("addHall") },
        ]}
      />
      <HallForm districts={districts} />
    </div>
  );
}
