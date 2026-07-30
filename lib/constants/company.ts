export const COMPANY_NAME = "گروه مهندسین کادوس";

export const COMPANY_OFFICE_NAME = "دفتر مرکزی گروه مهندسین کادوس";

/** Official Persian address for the public website. */
export const COMPANY_ADDRESS_FA =
  "تهران، بلوار آیت‌الله کاشانی، بلوار اباذر، نبش بوستان سوم غربی، مجتمع تجاری و اداری آیسان، واحد ۴۰۶ اداری";

export const COMPANY_CITY_FA = "تهران، ایران";

export type CompanyPhone = {
  id: string;
  label: string;
  display: string;
  tel: string;
};

export const COMPANY_PHONES: CompanyPhone[] = [
  {
    id: "main",
    label: "تلفن",
    display: "۰۲۱۴۴۰۸۵۶۹۸",
    tel: "+982144085698",
  },
  {
    id: "line2",
    label: "تلفن (۲)",
    display: "۰۲۱۴۴۰۶۶۱۳۵",
    tel: "+982144066135",
  },
  {
    id: "line3",
    label: "تلفن (۳)",
    display: "۰۲۱۴۴۰۳۲۱۰۳",
    tel: "+982144032103",
  },
];

export const COMPANY_PRIMARY_PHONE = COMPANY_PHONES[0]!;

export const COMPANY_MAPS_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  COMPANY_ADDRESS_FA,
)}`;

export const COMPANY_CONTACT_INFO_SETTING = {
  phone: COMPANY_PRIMARY_PHONE.tel,
  phones: COMPANY_PHONES.map((phone) => phone.tel),
  address: COMPANY_ADDRESS_FA,
} as const;
