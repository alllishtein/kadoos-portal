import type {
  CompensationComponentType,
  PayrollLineItemKind,
  PayrollLineItemSource,
} from "@prisma/client";

/** Draft line item before persistence. */
export type SnapshotItem = {
  kind: PayrollLineItemKind;
  source: PayrollLineItemSource;
  label: string;
  amount: number;
  isTaxable: boolean;
  sortOrder: number;
  sourceComponentId?: string | null;
  sourceAdvanceId?: string | null;
};

export type LineTotals = {
  earningsTotal: number;
  deductionsTotal: number;
  advanceRecoveryTotal: number;
  grossAmount: number;
  netAmount: number;
};

export type RunTotals = {
  employeeCount: number;
  grossTotal: number;
  deductionTotal: number;
  advanceTotal: number;
  netTotal: number;
};

export type CompensationComponentLike = {
  id: string;
  type: CompensationComponentType;
  label: string;
  amount: { toString(): string } | number | string;
  isTaxable: boolean;
  sortOrder: number;
};

export type CompensationProfileLike = {
  id: string;
  baseSalary: { toString(): string } | number | string;
  currency: string;
  effectiveFrom: Date;
  effectiveTo: Date | null;
  components: CompensationComponentLike[];
};

export type AdvanceLike = {
  id: string;
  status: string;
  balance: { toString(): string } | number | string;
};

export type ExtensionHookContext = {
  employeeId: string;
  periodStart: Date;
  periodEnd: Date;
  compensationProfileId: string;
  itemsSoFar: SnapshotItem[];
};

export type SkippedEmployee = {
  employeeId: string;
  employeeNumber: string;
  reason: string;
};
