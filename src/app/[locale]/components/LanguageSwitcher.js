"use client";

import { useRouter, usePathname } from "../../../i18n/navigation";
import { useLocale } from "next-intl";

export default function LanguageSwitcher() {
  const router = useRouter();
  const pathname = usePathname();
  const locale = useLocale();

  const toggleLocale = () => {
    const nextLocale = locale === "en" ? "fr" : "en";
    router.push(pathname, { locale: nextLocale });
  };

  return (
    <div
      style={{
        position: "absolute",
        top: "1rem",
        right: "1rem",
        border: "2px solid transparent",
        padding: "0.25rem",
        borderRadius: "0.25rem",
        zIndex: 1000,
      }}
    >
      <button
        onClick={toggleLocale}
        aria-label="Toggle Language"
        className={`px-3 py-1 rounded border border-[#FFFFFF] hover:border-[#85DF00] hover:bg-[#6bb300] transition-colors duration-200`}
      >
        <span
          className={`font-semibold text-sm text-[#FFFFFF] hover:text-[#FFFFFF] transition-colors duration-200`}
        >
          {locale === "en" ? "FR" : "EN"}
        </span>
      </button>
    </div>
  );
}
