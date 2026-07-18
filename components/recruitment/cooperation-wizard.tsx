"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type {
  CooperationType,
  Discipline,
  LicenseCompetence,
  LicenseGrade,
  OfficeDistance,
  Proficiency,
  SoftwareTool,
  SpecialtyCode,
} from "@prisma/client";

import {
  saveDraftAction,
  submitDraftAction,
  uploadFileAction,
  deleteFileAction,
} from "@/lib/actions/recruitment";
import type { DraftPatchInput } from "@/lib/validations/recruitment";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { SectionHeader } from "@/components/ui/section-header";
import {
  COOPERATION_TYPE_LABELS_FA,
  DISCIPLINE_LABELS_FA,
  LICENSE_COMPETENCE_LABELS_FA,
  LICENSE_GRADE_LABELS_FA,
  OFFICE_DISTANCE_LABELS_FA,
  PROFICIENCY_LABELS_FA,
  SOFTWARE_LABELS,
  SPECIALTIES_BY_DISCIPLINE,
  SPECIALTY_LABELS_FA,
  TEHRAN_DISTRICTS,
} from "@/lib/constants/recruitment";
import { COOPERATION_FILE_TYPE_LABELS_FA } from "@/lib/constants/cooperation";

export type WizardFile = {
  id: string;
  type: "RESUME" | "CERTIFICATE";
  fileName: string;
  sizeBytes: number;
};

export type WizardDraft = {
  id: string;
  discipline: Discipline;
  fullName: string;
  mobile: string;
  email: string | null;
  cityArea: string | null;
  tehranDistrict: string | null;

  officeDistance: OfficeDistance | null;
  yearsExperience: number | null;
  licenseCompetence: LicenseCompetence | null;
  licenseGrade: LicenseGrade | null;
  proposedRateToman: number | null;
  portfolioUrl: string | null;
  notes: string | null;
  cooperationTypes: CooperationType[];
  specialties: SpecialtyCode[];
  softwareSkills: Array<{ software: SoftwareTool; proficiency: Proficiency }>;
  files: WizardFile[];
};

const STEPS = ["اطلاعات فردی", "صلاحیت و همکاری", "تخصص‌ها", "فایل‌ها", "بازبینی"] as const;

type CooperationWizardProps = {
  initialDraft: WizardDraft;
};

export function CooperationWizard({ initialDraft }: CooperationWizardProps) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState(initialDraft);
  const [error, setError] = useState<string | undefined>();
  const [saving, setSaving] = useState(false);
  const [savedAt, setSavedAt] = useState<string | undefined>();
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const dirtyRef = useRef(false);
  const draftRef = useRef(draft);

  useEffect(() => {
    draftRef.current = draft;
  }, [draft]);

  const specialtyOptions = SPECIALTIES_BY_DISCIPLINE[draft.discipline];
  const needsSoftware = draft.specialties.includes("ARCH_3D_RENDER");

  const patchPayload = useCallback(() => {
    const d = draftRef.current;
    return {
      fullName: d.fullName,
      mobile: d.mobile,
      email: d.email,
      cityArea: d.cityArea,
      tehranDistrict: (d.tehranDistrict || null) as
        | DraftPatchInput["tehranDistrict"]
        | null,
      officeDistance: d.officeDistance,
      yearsExperience: d.yearsExperience,
      licenseCompetence: d.licenseCompetence,
      licenseGrade: d.licenseGrade,
      proposedRateToman: d.proposedRateToman,
      portfolioUrl: d.portfolioUrl,
      notes: d.notes,
      cooperationTypes: d.cooperationTypes,
      specialties: d.specialties,
      softwareSkills: needsSoftware ? d.softwareSkills : [],
    };
  }, [needsSoftware]);

  const autosave = useCallback(async () => {
    if (!dirtyRef.current) return;
    setSaving(true);
    setError(undefined);
    try {
      const result = await saveDraftAction(draftRef.current.id, patchPayload());
      if (!result.ok) {
        setError(result.message);
        return;
      }
      dirtyRef.current = false;
      setSavedAt(new Date().toLocaleTimeString("fa-IR"));
    } finally {
      setSaving(false);
    }
  }, [patchPayload]);

  useEffect(() => {
    const id = window.setInterval(() => {
      void autosave();
    }, 2500);
    return () => window.clearInterval(id);
  }, [autosave]);

  function markDirty<K extends keyof WizardDraft>(key: K, value: WizardDraft[K]) {
    dirtyRef.current = true;
    setDraft((prev) => ({ ...prev, [key]: value }));
  }

  function toggleType(type: CooperationType) {
    dirtyRef.current = true;
    setDraft((prev) => {
      const has = prev.cooperationTypes.includes(type);
      return {
        ...prev,
        cooperationTypes: has
          ? prev.cooperationTypes.filter((t) => t !== type)
          : [...prev.cooperationTypes, type],
      };
    });
  }

  function toggleSpecialty(code: SpecialtyCode) {
    dirtyRef.current = true;
    setDraft((prev) => {
      const has = prev.specialties.includes(code);
      const specialties = has
        ? prev.specialties.filter((s) => s !== code)
        : [...prev.specialties, code];
      const softwareSkills = specialties.includes("ARCH_3D_RENDER")
        ? prev.softwareSkills
        : [];
      return { ...prev, specialties, softwareSkills };
    });
  }

  function setSoftwareProficiency(software: SoftwareTool, proficiency: Proficiency | "") {
    dirtyRef.current = true;
    setDraft((prev) => {
      const without = prev.softwareSkills.filter((s) => s.software !== software);
      if (!proficiency) return { ...prev, softwareSkills: without };
      return {
        ...prev,
        softwareSkills: [...without, { software, proficiency }],
      };
    });
  }

  async function onNext() {
    await autosave();
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
  }

  async function onUpload(type: "RESUME" | "CERTIFICATE", fileList: FileList | null) {
    if (!fileList?.[0]) return;
    setUploading(true);
    setError(undefined);
    try {
      await autosave();
      const form = new FormData();
      form.set("type", type);
      form.set("file", fileList[0]);
      const result = await uploadFileAction(draft.id, form);
      if (!result.ok) {
        setError(result.message);
        return;
      }
      const record = result.data as WizardFile;
      setDraft((prev) => ({
        ...prev,
        files: [...prev.files.filter((f) => !(type === "RESUME" && f.type === "RESUME")), record],
      }));
      router.refresh();
    } finally {
      setUploading(false);
    }
  }

  async function onDeleteFile(fileId: string) {
    setError(undefined);
    const result = await deleteFileAction(draft.id, fileId);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    setDraft((prev) => ({
      ...prev,
      files: prev.files.filter((f) => f.id !== fileId),
    }));
  }

  async function onSubmit() {
    setSubmitting(true);
    setError(undefined);
    try {
      await autosave();
      const result = await submitDraftAction(draft.id);
      if (result && result.ok === false) {
        setError(result.message);
      }
    } catch {
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  }

  const softwareTools = useMemo(
    () => Object.keys(SOFTWARE_LABELS) as SoftwareTool[],
    [],
  );

  return (
    <div className="flex flex-col gap-6">
      <SectionHeader
        eyebrow="COOPERATE"
        title={`فرم همکاری — ${DISCIPLINE_LABELS_FA[draft.discipline]}`}
        dwgNo="COP-01"
        description="پیش‌نویس به‌صورت خودکار ذخیره می‌شود. پس از ارسال، قابل ویرایش نیست."
      />

      <div className="flex flex-wrap gap-1">
        {STEPS.map((label, index) => (
          <button
            key={label}
            type="button"
            onClick={() => setStep(index)}
            className={`border px-3 py-1.5 text-xs ${
              step === index
                ? "border-ink/40 bg-paper-dim font-medium"
                : "border-ink/15 text-ink-soft"
            }`}
          >
            {index + 1}. {label}
          </button>
        ))}
      </div>

      <p className="text-xs text-ink-soft">
        {saving ? "در حال ذخیره…" : savedAt ? `آخرین ذخیره: ${savedAt}` : "آماده برای ذخیره"}
      </p>

      {error ? (
        <Alert tone="error" title="خطا">
          {error}
        </Alert>
      ) : null}

      {step === 0 ? (
        <div className="grid max-w-xl grid-cols-1 gap-4">
          <FormField id="fullName" label="نام و نام خانوادگی">
            <Input
              id="fullName"
              className="font-sans tracking-normal"
              value={draft.fullName}
              onChange={(e) => markDirty("fullName", e.target.value)}
            />
          </FormField>
          <FormField id="mobile" label="موبایل">
            <Input
              id="mobile"
              dir="ltr"
              value={draft.mobile}
              onChange={(e) => markDirty("mobile", e.target.value)}
            />
          </FormField>
          <FormField id="email" label="ایمیل (اختیاری)">
            <Input
              id="email"
              className="font-sans tracking-normal"
              value={draft.email ?? ""}
              onChange={(e) => markDirty("email", e.target.value || null)}
            />
          </FormField>
          <FormField id="cityArea" label="شهر و منطقه محل سکونت">
            <Input
              id="cityArea"
              className="font-sans tracking-normal"
              value={draft.cityArea ?? ""}
              onChange={(e) => markDirty("cityArea", e.target.value || null)}
            />
          </FormField>
          <FormField id="district" label="منطقه تهران">
            <select
              id="district"
              className="h-11 w-full border border-ink/25 bg-paper px-3 text-sm"
              value={draft.tehranDistrict ?? ""}
              onChange={(e) =>
                markDirty("tehranDistrict", e.target.value || null)
              }
            >
              <option value="">—</option>
              {TEHRAN_DISTRICTS.map((d) => (
                <option key={d.code} value={d.code}>
                  {d.labelFa}
                </option>
              ))}
            </select>
          </FormField>
          <FormField id="distance" label="فاصله تا دفتر">
            <select
              id="distance"
              className="h-11 w-full border border-ink/25 bg-paper px-3 text-sm"
              value={draft.officeDistance ?? ""}
              onChange={(e) =>
                markDirty(
                  "officeDistance",
                  (e.target.value || null) as OfficeDistance | null,
                )
              }
            >
              <option value="">—</option>
              {(Object.keys(OFFICE_DISTANCE_LABELS_FA) as OfficeDistance[]).map(
                (k) => (
                  <option key={k} value={k}>
                    {OFFICE_DISTANCE_LABELS_FA[k]}
                  </option>
                ),
              )}
            </select>
          </FormField>
        </div>
      ) : null}

      {step === 1 ? (
        <div className="flex max-w-xl flex-col gap-4">
          <FormField id="years" label="سابقه حرفه‌ای (سال)">
            <Input
              id="years"
              type="number"
              dir="ltr"
              value={draft.yearsExperience ?? ""}
              onChange={(e) =>
                markDirty(
                  "yearsExperience",
                  e.target.value === "" ? null : Number(e.target.value),
                )
              }
            />
          </FormField>
          <fieldset>
            <legend className="mb-2 text-sm font-medium">نوع همکاری</legend>
            <div className="flex flex-col gap-2">
              {(Object.keys(COOPERATION_TYPE_LABELS_FA) as CooperationType[]).map(
                (type) => (
                  <label key={type} className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={draft.cooperationTypes.includes(type)}
                      onChange={() => toggleType(type)}
                    />
                    {COOPERATION_TYPE_LABELS_FA[type]}
                  </label>
                ),
              )}
            </div>
          </fieldset>
          <FormField id="competence" label="نوع صلاحیت پروانه">
            <select
              id="competence"
              className="h-11 w-full border border-ink/25 bg-paper px-3 text-sm"
              value={draft.licenseCompetence ?? ""}
              onChange={(e) =>
                markDirty(
                  "licenseCompetence",
                  (e.target.value || null) as LicenseCompetence | null,
                )
              }
            >
              <option value="">—</option>
              {(Object.keys(LICENSE_COMPETENCE_LABELS_FA) as LicenseCompetence[]).map(
                (k) => (
                  <option key={k} value={k}>
                    {LICENSE_COMPETENCE_LABELS_FA[k]}
                  </option>
                ),
              )}
            </select>
          </FormField>
          <FormField id="grade" label="پایه پروانه">
            <select
              id="grade"
              className="h-11 w-full border border-ink/25 bg-paper px-3 text-sm"
              value={draft.licenseGrade ?? ""}
              onChange={(e) =>
                markDirty(
                  "licenseGrade",
                  (e.target.value || null) as LicenseGrade | null,
                )
              }
            >
              <option value="">—</option>
              {(Object.keys(LICENSE_GRADE_LABELS_FA) as LicenseGrade[]).map((k) => (
                <option key={k} value={k}>
                  {LICENSE_GRADE_LABELS_FA[k]}
                </option>
              ))}
            </select>
          </FormField>
          <FormField id="rate" label="تعرفه پیشنهادی (تومان / م²)">
            <Input
              id="rate"
              type="number"
              dir="ltr"
              value={draft.proposedRateToman ?? ""}
              onChange={(e) =>
                markDirty(
                  "proposedRateToman",
                  e.target.value === "" ? null : Number(e.target.value),
                )
              }
            />
          </FormField>
        </div>
      ) : null}

      {step === 2 ? (
        <div className="flex max-w-xl flex-col gap-4">
          <fieldset>
            <legend className="mb-2 text-sm font-medium">زمینه‌های همکاری</legend>
            <div className="flex flex-col gap-2">
              {specialtyOptions.map((code) => (
                <label key={code} className="flex items-start gap-2 text-sm">
                  <input
                    type="checkbox"
                    className="mt-1"
                    checked={draft.specialties.includes(code)}
                    onChange={() => toggleSpecialty(code)}
                  />
                  <span>{SPECIALTY_LABELS_FA[code]}</span>
                </label>
              ))}
            </div>
          </fieldset>
          {needsSoftware ? (
            <div className="border border-ink/15 p-3">
              <p className="mb-2 text-sm font-medium">نرم‌افزارهای سه‌بعدی</p>
              <div className="flex flex-col gap-2">
                {softwareTools.map((tool) => {
                  const current =
                    draft.softwareSkills.find((s) => s.software === tool)
                      ?.proficiency ?? "";
                  return (
                    <div key={tool} className="flex items-center justify-between gap-2">
                      <span className="text-sm">{SOFTWARE_LABELS[tool]}</span>
                      <select
                        className="h-9 border border-ink/25 bg-paper px-2 text-sm"
                        value={current}
                        onChange={(e) =>
                          setSoftwareProficiency(
                            tool,
                            (e.target.value || "") as Proficiency | "",
                          )
                        }
                      >
                        <option value="">—</option>
                        {(Object.keys(PROFICIENCY_LABELS_FA) as Proficiency[]).map(
                          (p) => (
                            <option key={p} value={p}>
                              {PROFICIENCY_LABELS_FA[p]}
                            </option>
                          ),
                        )}
                      </select>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : null}
        </div>
      ) : null}

      {step === 3 ? (
        <div className="flex max-w-xl flex-col gap-4">
          <FormField id="portfolioUrl" label="لینک نمونه کار (اختیاری)">
            <Input
              id="portfolioUrl"
              className="font-sans tracking-normal"
              dir="ltr"
              value={draft.portfolioUrl ?? ""}
              onChange={(e) => markDirty("portfolioUrl", e.target.value || null)}
            />
          </FormField>
          <FormField id="notes" label="توضیحات تکمیلی">
            <textarea
              id="notes"
              rows={4}
              className="w-full border border-ink/25 bg-paper px-3 py-2 text-sm"
              value={draft.notes ?? ""}
              onChange={(e) => markDirty("notes", e.target.value || null)}
            />
          </FormField>
          <div className="border border-ink/15 p-3">
            <p className="text-sm font-medium">
              {COOPERATION_FILE_TYPE_LABELS_FA.RESUME} (حداکثر ۱۰ مگابایت)
            </p>
            <input
              type="file"
              accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
              disabled={uploading}
              className="mt-2 block w-full text-sm"
              onChange={(e) => void onUpload("RESUME", e.target.files)}
            />
          </div>
          <div className="border border-ink/15 p-3">
            <p className="text-sm font-medium">
              {COOPERATION_FILE_TYPE_LABELS_FA.CERTIFICATE} (تا ۱۰ فایل، هر کدام ۵ مگ)
            </p>
            <input
              type="file"
              accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
              disabled={uploading}
              className="mt-2 block w-full text-sm"
              onChange={(e) => void onUpload("CERTIFICATE", e.target.files)}
            />
          </div>
          <ul className="flex flex-col gap-2 text-sm">
            {draft.files.map((file) => (
              <li
                key={file.id}
                className="flex items-center justify-between gap-2 border border-ink/10 px-3 py-2"
              >
                <span>
                  {COOPERATION_FILE_TYPE_LABELS_FA[file.type]} — {file.fileName}
                </span>
                <button
                  type="button"
                  className="text-signal text-xs"
                  onClick={() => void onDeleteFile(file.id)}
                >
                  حذف
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {step === 4 ? (
        <div className="max-w-xl border border-ink/20 p-4 text-sm text-ink">
          <p>
            <strong>{draft.fullName}</strong> — {draft.mobile}
          </p>
          <p className="mt-2 text-ink-soft">
            تخصص‌ها:{" "}
            {draft.specialties.map((s) => SPECIALTY_LABELS_FA[s]).join("، ") ||
              "—"}
          </p>
          <p className="mt-2 text-ink-soft">فایل‌ها: {draft.files.length}</p>
          <Alert tone="info" className="mt-4" title="تأیید نهایی">
            با ارسال، درخواست ثبت می‌شود و یک تیکت پیگیری ساخته می‌شود.
          </Alert>
        </div>
      ) : null}

      <div className="flex flex-wrap gap-2">
        {step > 0 ? (
          <Button type="button" variant="secondary" onClick={() => setStep((s) => s - 1)}>
            قبلی
          </Button>
        ) : null}
        {step < STEPS.length - 1 ? (
          <Button type="button" onClick={() => void onNext()} loading={saving}>
            بعدی
          </Button>
        ) : (
          <Button type="button" onClick={() => void onSubmit()} loading={submitting}>
            ارسال نهایی
          </Button>
        )}
        <Button type="button" variant="ghost" onClick={() => void autosave()} loading={saving}>
          ذخیره پیش‌نویس
        </Button>
      </div>
    </div>
  );
}
