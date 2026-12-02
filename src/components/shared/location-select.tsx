"use client";

import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { FormField } from "@/components/shared/form-field";
import { DISTRICTS, DIVISIONS, districtsOf, findDistrict, type Division } from "@/lib/data/bd-locations";

interface LocationSelectProps {
  /** Selected district key (English). Empty string when nothing is chosen. */
  district: string;
  onChange: (district: string) => void;
  error?: string;
  idPrefix?: string;
}

const SELECT_CLASS =
  "h-12 w-full rounded-sm border border-input bg-surface px-3 text-base focus-visible:border-ring aria-invalid:border-destructive";

/** Division → district, using native selects: fast and reliable on low-end phones. */
export function LocationSelect({ district, onChange, error, idPrefix = "loc" }: LocationSelectProps) {
  const t = useTranslations("location");
  const locale = useLocale();
  const [division, setDivision] = useState<Division | "">(findDistrict(district)?.division ?? "");

  const options = division ? districtsOf(division) : DISTRICTS;

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <FormField id={`${idPrefix}-division`} label={t("division")}>
        <select
          id={`${idPrefix}-division`}
          className={SELECT_CLASS}
          value={division}
          onChange={(e) => {
            setDivision(e.target.value as Division | "");
            onChange("");
          }}
        >
          <option value="">{t("selectDivision")}</option>
          {DIVISIONS.map((d) => (
            <option key={d.key} value={d.key}>
              {locale === "bn" ? d.bn : d.key}
            </option>
          ))}
        </select>
      </FormField>

      <FormField id={`${idPrefix}-district`} label={t("district")} error={error}>
        <select
          id={`${idPrefix}-district`}
          className={SELECT_CLASS}
          value={district}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${idPrefix}-district-error` : undefined}
          onChange={(e) => {
            const key = e.target.value;
            onChange(key);
            const found = findDistrict(key);
            if (found) setDivision(found.division);
          }}
        >
          <option value="">{t("selectDistrict")}</option>
          {options.map((d) => (
            <option key={d.key} value={d.key}>
              {locale === "bn" ? d.bn : d.key}
            </option>
          ))}
        </select>
      </FormField>
    </div>
  );
}
