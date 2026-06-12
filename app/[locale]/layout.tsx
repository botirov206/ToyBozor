import { NextIntlClientProvider, hasLocale } from "next-intl";
import { getMessages } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { Toaster } from "sonner";
import QueryProvider from "@/components/shared/QueryProvider";
import LocaleHtmlUpdater from "@/components/shared/LocaleHtmlUpdater";

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();

  const messages = await getMessages();

  return (
    <NextIntlClientProvider messages={messages}>
      <QueryProvider>
        <LocaleHtmlUpdater locale={locale} />
        {children}
        <Toaster position="top-center" richColors />
      </QueryProvider>
    </NextIntlClientProvider>
  );
}
