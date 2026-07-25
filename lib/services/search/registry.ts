import type { Actor } from "@/lib/services/crm/visibility";
import { LicensedModule } from "@prisma/client";
import { isModuleLicensed, type LicenseSnapshot } from "@/lib/services/licensing";
import type { SearchEntityType, SearchHit } from "./dto";
import { searchAudit } from "./adapters/audit";
import { searchCompanies } from "./adapters/companies";
import { searchFinance } from "./adapters/finance";
import { searchMissions } from "./adapters/missions";
import { searchPayroll } from "./adapters/payroll";
import { searchProjects } from "./adapters/projects";
import { searchRecruitment } from "./adapters/recruitment";
import { searchSiteVisits } from "./adapters/site-visits";
import { searchTickets } from "./adapters/tickets";
import { searchUsers } from "./adapters/users";
import { canSearchType } from "./permissions";

export type SearchAdapterId =
  | "users"
  | "companies"
  | "projects"
  | "tickets"
  | "recruitment"
  | "missions"
  | "site-visits"
  | "payroll"
  | "finance"
  | "audit";

export type SearchAdapter = {
  id: SearchAdapterId;
  /** Entity types this adapter may emit. */
  types: SearchEntityType[];
  search: (
    actor: Actor,
    q: string,
    types?: SearchEntityType[],
  ) => Promise<SearchHit[]>;
};

export const SEARCH_ADAPTERS: SearchAdapter[] = [
  {
    id: "users",
    types: ["USER"],
    search: (actor, q) => searchUsers(actor, q),
  },
  {
    id: "companies",
    types: ["COMPANY"],
    search: (actor, q) => searchCompanies(actor, q),
  },
  {
    id: "projects",
    types: ["PROJECT"],
    search: (actor, q) => searchProjects(actor, q),
  },
  {
    id: "tickets",
    types: ["TICKET"],
    search: (actor, q) => searchTickets(actor, q),
  },
  {
    id: "recruitment",
    types: ["RECRUITMENT"],
    search: (actor, q) => searchRecruitment(actor, q),
  },
  {
    id: "missions",
    types: ["MISSION"],
    search: (actor, q) => searchMissions(actor, q),
  },
  {
    id: "site-visits",
    types: ["SITE_VISIT"],
    search: (actor, q) => searchSiteVisits(actor, q),
  },
  {
    id: "payroll",
    types: ["EMPLOYEE", "PAYROLL_RUN"],
    search: (actor, q, types) => searchPayroll(actor, q, types),
  },
  {
    id: "finance",
    types: ["TRANSACTION"],
    search: (actor, q) => searchFinance(actor, q),
  },
  {
    id: "audit",
    types: ["AUDIT_EVENT"],
    search: (actor, q) => searchAudit(actor, q),
  },
];

export const ADAPTER_MODULE: Record<SearchAdapterId, LicensedModule> = {
  users: LicensedModule.USER_ADMIN,
  companies: LicensedModule.CRM_ADMIN,
  projects: LicensedModule.CRM_ADMIN,
  tickets: LicensedModule.TICKETS,
  recruitment: LicensedModule.RECRUITMENT,
  missions: LicensedModule.OPERATIONS,
  "site-visits": LicensedModule.OPERATIONS,
  payroll: LicensedModule.PAYROLL,
  finance: LicensedModule.FINANCE,
  audit: LicensedModule.AUDIT,
};

export function adaptersForRequest(
  actor: Actor,
  types: SearchEntityType[] | undefined,
  snapshot: LicenseSnapshot,
): SearchAdapter[] {
  return SEARCH_ADAPTERS.filter((adapter) => {
    if (!isModuleLicensed(snapshot, ADAPTER_MODULE[adapter.id])) return false;
    const allowedTypes = adapter.types.filter((type) =>
      canSearchType(actor, type, snapshot),
    );
    if (allowedTypes.length === 0) return false;
    if (!types || types.length === 0) return true;
    return allowedTypes.some((type) => types.includes(type));
  });
}
