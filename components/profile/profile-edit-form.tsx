"use client";

import type {
  Discipline,
  LicenseCompetence,
  LicenseGrade,
  Proficiency,
  SoftwareTool,
  SpecialtyCode,
} from "@prisma/client";
import { useRouter } from "next/navigation";
import { useMemo, useRef, useState, type FormEvent } from "react";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { UserAvatar } from "@/components/ui/user-avatar";
import {
  DISCIPLINE_LABELS_FA,
  LICENSE_COMPETENCE_LABELS_FA,
  LICENSE_GRADE_LABELS_FA,
  PROFICIENCY_LABELS_FA,
  SOFTWARE_LABELS,
  SPECIALTIES_BY_DISCIPLINE,
  SPECIALTY_LABELS_FA,
  TEHRAN_DISTRICTS,
} from "@/lib/constants/recruitment";
import type { ProfilePublic } from "@/lib/services/profile/dto";

type Props = {
  initial: ProfilePublic;
};

const DISCIPLINES = Object.keys(DISCIPLINE_LABELS_FA) as Discipline[];
const LICENSE_COMPETENCES = Object.keys(
  LICENSE_COMPETENCE_LABELS_FA,
) as LicenseCompetence[];
const LICENSE_GRADES = Object.keys(LICENSE_GRADE_LABELS_FA) as LicenseGrade[];
const SOFTWARE_TOOLS = Object.keys(SOFTWARE_LABELS) as SoftwareTool[];
const PROFICIENCIES = Object.keys(PROFICIENCY_LABELS_FA) as Proficiency[];

export function ProfileEditForm({ initial }: Props) {
  const router = useRouter();
  const avatarRef = useRef<HTMLInputElement>(null);
  const resumeRef = useRef<HTMLInputElement>(null);
  const certRef = useRef<HTMLInputElement>(null);

  const [profile, setProfile] = useState(initial);
  const [name, setName] = useState(initial.name ?? "");
  const [email, setEmail] = useState(initial.email ?? "");
  const [bio, setBio] = useState(initial.bio ?? "");
  const [cityArea, setCityArea] = useState(initial.cityArea ?? "");
  const [tehranDistrict, setTehranDistrict] = useState(
    initial.tehranDistrict ?? "",
  );
  const [titleFa, setTitleFa] = useState(initial.titleFa ?? "");
  const [discipline, setDiscipline] = useState<Discipline | "">(
    (initial.discipline as Discipline | null) ?? "",
  );
  const [yearsExperience, setYearsExperience] = useState(
    initial.yearsExperience?.toString() ?? "",
  );
  const [licenseCompetence, setLicenseCompetence] = useState<
    LicenseCompetence | ""
  >((initial.licenseCompetence as LicenseCompetence | null) ?? "");
  const [licenseGrade, setLicenseGrade] = useState<LicenseGrade | "">(
    (initial.licenseGrade as LicenseGrade | null) ?? "",
  );
  const [portfolioUrl, setPortfolioUrl] = useState(initial.portfolioUrl ?? "");
  const [workSummary, setWorkSummary] = useState(initial.workSummary ?? "");
  const [specialties, setSpecialties] = useState<SpecialtyCode[]>(
    initial.specialties as SpecialtyCode[],
  );
  const [softwareSkills, setSoftwareSkills] = useState(
    initial.softwareSkills.map((row) => ({
      tool: row.tool as SoftwareTool,
      proficiency: row.proficiency as Proficiency,
    })),
  );

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>();
  const [info, setInfo] = useState<string>();

  const specialtyOptions = useMemo(() => {
    if (!discipline) return [];
    return SPECIALTIES_BY_DISCIPLINE[discipline];
  }, [discipline]);

  function applyProfile(next: ProfilePublic) {
    setProfile(next);
    setName(next.name ?? "");
    setEmail(next.email ?? "");
    setBio(next.bio ?? "");
    setCityArea(next.cityArea ?? "");
    setTehranDistrict(next.tehranDistrict ?? "");
    setTitleFa(next.titleFa ?? "");
    setDiscipline((next.discipline as Discipline | null) ?? "");
    setYearsExperience(next.yearsExperience?.toString() ?? "");
    setLicenseCompetence(
      (next.licenseCompetence as LicenseCompetence | null) ?? "",
    );
    setLicenseGrade((next.licenseGrade as LicenseGrade | null) ?? "");
    setPortfolioUrl(next.portfolioUrl ?? "");
    setWorkSummary(next.workSummary ?? "");
    setSpecialties(next.specialties as SpecialtyCode[]);
    setSoftwareSkills(
      next.softwareSkills.map((row) => ({
        tool: row.tool as SoftwareTool,
        proficiency: row.proficiency as Proficiency,
      })),
    );
  }

  async function onSave(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(undefined);
    setInfo(undefined);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim() || null,
          email: email.trim() || null,
          bio: bio.trim() || null,
          cityArea: cityArea.trim() || null,
          tehranDistrict: tehranDistrict || null,
          titleFa: titleFa.trim() || null,
          discipline: discipline || null,
          yearsExperience: yearsExperience === "" ? null : yearsExperience,
          licenseCompetence: licenseCompetence || null,
          licenseGrade: licenseGrade || null,
          portfolioUrl: portfolioUrl.trim() || null,
          workSummary: workSummary.trim() || null,
          specialties,
          softwareSkills,
        }),
      });
      const data = (await res.json()) as {
        profile?: ProfilePublic;
        message?: string;
      };
      if (!res.ok) {
        setError(data.message ?? "ذخیره ناموفق بود.");
        return;
      }
      if (data.profile) applyProfile(data.profile);
      setInfo("پروفایل ذخیره شد.");
      router.refresh();
    } catch {
      setError("خطای شبکه. دوباره تلاش کنید.");
    } finally {
      setLoading(false);
    }
  }

  async function onAvatarSelected(file: File | null) {
    if (!file) return;
    setLoading(true);
    setError(undefined);
    setInfo(undefined);
    try {
      const form = new FormData();
      form.set("file", file);
      const res = await fetch("/api/profile/avatar", { method: "POST", body: form });
      const data = (await res.json()) as {
        profile?: ProfilePublic;
        message?: string;
      };
      if (!res.ok) {
        setError(data.message ?? "آپلود تصویر ناموفق بود.");
        return;
      }
      if (data.profile) applyProfile(data.profile);
      setInfo("تصویر بهینه و ذخیره شد (WebP مربعی).");
      router.refresh();
    } catch {
      setError("خطای شبکه. دوباره تلاش کنید.");
    } finally {
      setLoading(false);
      if (avatarRef.current) avatarRef.current.value = "";
    }
  }

  async function onRemoveAvatar() {
    setLoading(true);
    setError(undefined);
    setInfo(undefined);
    try {
      const res = await fetch("/api/profile/avatar", { method: "DELETE" });
      const data = (await res.json()) as {
        profile?: ProfilePublic;
        message?: string;
      };
      if (!res.ok) {
        setError(data.message ?? "حذف تصویر ناموفق بود.");
        return;
      }
      if (data.profile) applyProfile(data.profile);
      setInfo("تصویر پروفایل حذف شد.");
      router.refresh();
    } catch {
      setError("خطای شبکه. دوباره تلاش کنید.");
    } finally {
      setLoading(false);
    }
  }

  async function onUploadFile(kind: "RESUME" | "CERTIFICATE", file: File | null) {
    if (!file) return;
    setLoading(true);
    setError(undefined);
    setInfo(undefined);
    try {
      const form = new FormData();
      form.set("file", file);
      form.set("kind", kind);
      const res = await fetch("/api/profile/files", { method: "POST", body: form });
      const data = (await res.json()) as {
        profile?: ProfilePublic;
        message?: string;
      };
      if (!res.ok) {
        setError(data.message ?? "آپلود فایل ناموفق بود.");
        return;
      }
      if (data.profile) applyProfile(data.profile);
      setInfo(kind === "RESUME" ? "رزومه ذخیره شد." : "گواهی ذخیره شد.");
      router.refresh();
    } catch {
      setError("خطای شبکه. دوباره تلاش کنید.");
    } finally {
      setLoading(false);
      if (kind === "RESUME" && resumeRef.current) resumeRef.current.value = "";
      if (kind === "CERTIFICATE" && certRef.current) certRef.current.value = "";
    }
  }

  async function onDeleteFile(fileId: string) {
    setLoading(true);
    setError(undefined);
    setInfo(undefined);
    try {
      const res = await fetch(`/api/profile/files?id=${encodeURIComponent(fileId)}`, {
        method: "DELETE",
      });
      const data = (await res.json()) as {
        profile?: ProfilePublic;
        message?: string;
      };
      if (!res.ok) {
        setError(data.message ?? "حذف فایل ناموفق بود.");
        return;
      }
      if (data.profile) applyProfile(data.profile);
      setInfo("فایل حذف شد.");
      router.refresh();
    } catch {
      setError("خطای شبکه. دوباره تلاش کنید.");
    } finally {
      setLoading(false);
    }
  }

  function toggleSpecialty(code: SpecialtyCode) {
    setSpecialties((current) =>
      current.includes(code)
        ? current.filter((item) => item !== code)
        : [...current, code],
    );
  }

  function toggleSoftware(tool: SoftwareTool) {
    setSoftwareSkills((current) => {
      const exists = current.find((row) => row.tool === tool);
      if (exists) return current.filter((row) => row.tool !== tool);
      return [...current, { tool, proficiency: "AVERAGE" as Proficiency }];
    });
  }

  function setSoftwareLevel(tool: SoftwareTool, proficiency: Proficiency) {
    setSoftwareSkills((current) =>
      current.map((row) => (row.tool === tool ? { ...row, proficiency } : row)),
    );
  }

  const resume = profile.files.find((file) => file.kind === "RESUME");
  const certificates = profile.files.filter((file) => file.kind === "CERTIFICATE");

  return (
    <div className="flex flex-col gap-8">
      {error ? <Alert tone="error" title="خطا">{error}</Alert> : null}
      {info ? <Alert tone="success" title="انجام شد">{info}</Alert> : null}

      <section className="flex flex-col gap-4 border border-ink/20 p-4">
        <h3 className="text-sm font-semibold">تصویر پروفایل</h3>
        <div className="flex flex-wrap items-center gap-4">
          <UserAvatar
            userId={profile.id}
            name={profile.name}
            mobile={profile.mobile}
            hasAvatar={profile.hasAvatar}
            size="lg"
          />
          <div className="flex flex-wrap gap-2">
            <input
              ref={avatarRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              onChange={(e) => onAvatarSelected(e.target.files?.[0] ?? null)}
            />
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={loading}
              onClick={() => avatarRef.current?.click()}
            >
              انتخاب تصویر
            </Button>
            {profile.hasAvatar ? (
              <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={loading}
                onClick={onRemoveAvatar}
              >
                حذف تصویر
              </Button>
            ) : null}
          </div>
          <p className="w-full text-xs text-ink-soft">
            JPEG/PNG/WebP تا ۵ مگابایت — سرور به‌صورت مربعی ۵۱۲px و WebP بهینه
            ذخیره می‌کند.
          </p>
        </div>
      </section>

      <form onSubmit={onSave} className="flex flex-col gap-8">
        <section className="flex flex-col gap-4 border border-ink/20 p-4">
          <h3 className="text-sm font-semibold">اطلاعات فردی</h3>
          <div className="grid max-w-3xl gap-4 md:grid-cols-2">
            <FormField label="شماره موبایل" id="profile-mobile">
              <Input
                id="profile-mobile"
                value={profile.mobile}
                disabled
                dir="ltr"
                data-latin-nums="true"
              />
            </FormField>
            <FormField label="نام و نام خانوادگی" id="profile-name">
              <Input
                id="profile-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={200}
                disabled={loading}
              />
            </FormField>
            <FormField label="ایمیل" id="profile-email">
              <Input
                id="profile-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                maxLength={200}
                disabled={loading}
                dir="ltr"
              />
            </FormField>
            <FormField label="عنوان شغلی" id="profile-title">
              <Input
                id="profile-title"
                value={titleFa}
                onChange={(e) => setTitleFa(e.target.value)}
                maxLength={120}
                disabled={loading}
                placeholder="مثلاً مهندس معمار"
              />
            </FormField>
            <FormField label="شهر / محدوده" id="profile-city">
              <Input
                id="profile-city"
                value={cityArea}
                onChange={(e) => setCityArea(e.target.value)}
                maxLength={120}
                disabled={loading}
              />
            </FormField>
            <FormField label="منطقه تهران" id="profile-district">
              <select
                id="profile-district"
                className="h-11 w-full rounded-[var(--radius-sm)] border border-ink/25 bg-paper px-3 text-ink"
                value={tehranDistrict}
                onChange={(e) => setTehranDistrict(e.target.value)}
                disabled={loading}
              >
                <option value="">—</option>
                {TEHRAN_DISTRICTS.map((row) => (
                  <option key={row.code} value={row.code}>
                    {row.labelFa}
                  </option>
                ))}
              </select>
            </FormField>
          </div>
          <FormField label="درباره من" id="profile-bio">
            <textarea
              id="profile-bio"
              className="min-h-24 w-full rounded-[var(--radius-sm)] border border-ink/25 bg-paper px-3 py-2 text-sm text-ink"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              maxLength={1000}
              disabled={loading}
            />
          </FormField>
        </section>

        <section className="flex flex-col gap-4 border border-ink/20 p-4">
          <h3 className="text-sm font-semibold">اطلاعات کاری</h3>
          <div className="grid max-w-3xl gap-4 md:grid-cols-2">
            <FormField label="رشته" id="profile-discipline">
              <select
                id="profile-discipline"
                className="h-11 w-full rounded-[var(--radius-sm)] border border-ink/25 bg-paper px-3 text-ink"
                value={discipline}
                onChange={(e) => {
                  const next = e.target.value as Discipline | "";
                  setDiscipline(next);
                  setSpecialties([]);
                }}
                disabled={loading}
              >
                <option value="">—</option>
                {DISCIPLINES.map((key) => (
                  <option key={key} value={key}>
                    {DISCIPLINE_LABELS_FA[key]}
                  </option>
                ))}
              </select>
            </FormField>
            <FormField label="سابقه (سال)" id="profile-years">
              <Input
                id="profile-years"
                inputMode="numeric"
                value={yearsExperience}
                onChange={(e) => setYearsExperience(e.target.value)}
                disabled={loading}
                dir="ltr"
              />
            </FormField>
            <FormField label="صلاحیت پروانه" id="profile-license-c">
              <select
                id="profile-license-c"
                className="h-11 w-full rounded-[var(--radius-sm)] border border-ink/25 bg-paper px-3 text-ink"
                value={licenseCompetence}
                onChange={(e) =>
                  setLicenseCompetence(e.target.value as LicenseCompetence | "")
                }
                disabled={loading}
              >
                <option value="">—</option>
                {LICENSE_COMPETENCES.map((key) => (
                  <option key={key} value={key}>
                    {LICENSE_COMPETENCE_LABELS_FA[key]}
                  </option>
                ))}
              </select>
            </FormField>
            <FormField label="پایه پروانه" id="profile-license-g">
              <select
                id="profile-license-g"
                className="h-11 w-full rounded-[var(--radius-sm)] border border-ink/25 bg-paper px-3 text-ink"
                value={licenseGrade}
                onChange={(e) =>
                  setLicenseGrade(e.target.value as LicenseGrade | "")
                }
                disabled={loading}
              >
                <option value="">—</option>
                {LICENSE_GRADES.map((key) => (
                  <option key={key} value={key}>
                    {LICENSE_GRADE_LABELS_FA[key]}
                  </option>
                ))}
              </select>
            </FormField>
            <FormField label="لینک نمونه‌کار / پورتفolio" id="profile-portfolio">
              <Input
                id="profile-portfolio"
                value={portfolioUrl}
                onChange={(e) => setPortfolioUrl(e.target.value)}
                maxLength={500}
                disabled={loading}
                dir="ltr"
                placeholder="https://"
              />
            </FormField>
          </div>

          {specialtyOptions.length > 0 ? (
            <div>
              <p className="mb-2 text-sm text-ink-soft">تخصص‌ها</p>
              <div className="flex flex-wrap gap-2">
                {specialtyOptions.map((code) => {
                  const active = specialties.includes(code);
                  return (
                    <button
                      key={code}
                      type="button"
                      disabled={loading}
                      onClick={() => toggleSpecialty(code)}
                      className={
                        active
                          ? "border border-ink bg-ink px-2 py-1 text-xs text-paper"
                          : "border border-ink/25 px-2 py-1 text-xs text-ink"
                      }
                    >
                      {SPECIALTY_LABELS_FA[code]}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}

          <div>
            <p className="mb-2 text-sm text-ink-soft">نرم‌افزارها</p>
            <div className="flex flex-col gap-2">
              {SOFTWARE_TOOLS.map((tool) => {
                const selected = softwareSkills.find((row) => row.tool === tool);
                return (
                  <div key={tool} className="flex flex-wrap items-center gap-2">
                    <label className="inline-flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={Boolean(selected)}
                        disabled={loading}
                        onChange={() => toggleSoftware(tool)}
                      />
                      {SOFTWARE_LABELS[tool]}
                    </label>
                    {selected ? (
                      <select
                        className="h-9 rounded-[var(--radius-sm)] border border-ink/25 bg-paper px-2 text-xs"
                        value={selected.proficiency}
                        disabled={loading}
                        onChange={(e) =>
                          setSoftwareLevel(
                            tool,
                            e.target.value as Proficiency,
                          )
                        }
                      >
                        {PROFICIENCIES.map((level) => (
                          <option key={level} value={level}>
                            {PROFICIENCY_LABELS_FA[level]}
                          </option>
                        ))}
                      </select>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </div>

          <FormField label="خلاصه سوابق کاری" id="profile-work-summary">
            <textarea
              id="profile-work-summary"
              className="min-h-28 w-full rounded-[var(--radius-sm)] border border-ink/25 bg-paper px-3 py-2 text-sm text-ink"
              value={workSummary}
              onChange={(e) => setWorkSummary(e.target.value)}
              maxLength={2000}
              disabled={loading}
            />
          </FormField>
        </section>

        <section className="flex flex-col gap-4 border border-ink/20 p-4">
          <h3 className="text-sm font-semibold">رزومه و مدارک</h3>
          <p className="text-xs text-ink-soft">
            PDF یا Word — حداکثر ۸ مگابایت. رزومه جدید جایگزین قبلی می‌شود.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <input
              ref={resumeRef}
              type="file"
              accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              className="sr-only"
              onChange={(e) =>
                void onUploadFile("RESUME", e.target.files?.[0] ?? null)
              }
            />
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={loading}
              onClick={() => resumeRef.current?.click()}
            >
              آپلود رزومه
            </Button>
            {resume ? (
              <span className="inline-flex items-center gap-2 text-sm">
                <a
                  href={resume.downloadUrl}
                  className="underline-offset-2 hover:underline"
                >
                  {resume.fileName}
                </a>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={loading}
                  onClick={() => void onDeleteFile(resume.id)}
                >
                  حذف
                </Button>
              </span>
            ) : (
              <span className="text-sm text-ink-soft">رزومه‌ای ثبت نشده</span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <input
              ref={certRef}
              type="file"
              accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              className="sr-only"
              onChange={(e) =>
                void onUploadFile("CERTIFICATE", e.target.files?.[0] ?? null)
              }
            />
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={loading}
              onClick={() => certRef.current?.click()}
            >
              افزودن گواهی / مدرک
            </Button>
          </div>
          {certificates.length > 0 ? (
            <ul className="flex flex-col gap-2 text-sm">
              {certificates.map((file) => (
                <li key={file.id} className="flex flex-wrap items-center gap-2">
                  <a
                    href={file.downloadUrl}
                    className="underline-offset-2 hover:underline"
                  >
                    {file.fileName}
                  </a>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={loading}
                    onClick={() => void onDeleteFile(file.id)}
                  >
                    حذف
                  </Button>
                </li>
              ))}
            </ul>
          ) : null}
        </section>

        <Button type="submit" disabled={loading} className="max-w-xs">
          {loading ? "در حال ذخیره…" : "ذخیره همه اطلاعات"}
        </Button>
      </form>
    </div>
  );
}
