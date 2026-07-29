"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import type {
  ExpenseCategory,
  IncomeCategory,
  PaymentMethod,
  TransactionType,
} from "@prisma/client";

import {
  createTransactionAction,
  updateTransactionAction,
} from "@/lib/actions/financial";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { DatePickerInput } from "@/components/ui/date-picker";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import {
  EXPENSE_CATEGORY_LABELS_FA,
  INCOME_CATEGORY_LABELS_FA,
  PAYMENT_METHOD_LABELS_FA,
  TRANSACTION_TYPE_LABELS_FA,
} from "@/lib/constants/finance";

type Option = { id: string; name: string };

type Props = {
  mode: "create" | "edit";
  transactionId?: string;
  companies: Option[];
  projects: Option[];
  initial?: {
    type: TransactionType;
    incomeCategory: IncomeCategory | null;
    expenseCategory: ExpenseCategory | null;
    amount: number;
    paymentMethod: PaymentMethod;
    checkDueDate: string | null;
    companyId: string | null;
    companyLabel: string | null;
    projectId: string | null;
    description: string | null;
  };
};

export function TransactionForm({
  mode,
  transactionId,
  companies,
  projects,
  initial,
}: Props) {
  const router = useRouter();
  const [type, setType] = useState<TransactionType>(initial?.type ?? "INCOME");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    initial?.paymentMethod ?? "CASH",
  );
  const [incomeCategory, setIncomeCategory] = useState(
    initial?.incomeCategory ?? "OWNER_PAYMENT",
  );
  const [expenseCategory, setExpenseCategory] = useState(
    initial?.expenseCategory ?? "STAFF_SALARY",
  );
  const [amount, setAmount] = useState(String(initial?.amount ?? ""));
  const [checkDueDate, setCheckDueDate] = useState(
    initial?.checkDueDate
      ? initial.checkDueDate.slice(0, 10)
      : "",
  );
  const [companyId, setCompanyId] = useState(initial?.companyId ?? "");
  const [companyLabel, setCompanyLabel] = useState(initial?.companyLabel ?? "");
  const [projectId, setProjectId] = useState(initial?.projectId ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(undefined);

    const payload = {
      type,
      paymentMethod,
      amount: Number(amount),
      incomeCategory: type === "INCOME" ? incomeCategory : null,
      expenseCategory: type === "EXPENSE" ? expenseCategory : null,
      checkDueDate:
        paymentMethod === "CHECK" && checkDueDate
          ? new Date(checkDueDate).toISOString()
          : null,
      companyId: companyId || null,
      companyLabel: companyLabel || null,
      projectId: projectId || null,
      description: description || null,
      source: "MANUAL" as const,
    };

    try {
      if (mode === "create") {
        const result = await createTransactionAction(payload);
        if (result && result.ok === false) setError(result.message);
      } else if (transactionId) {
        const result = await updateTransactionAction(transactionId, payload);
        if (!result.ok) {
          setError(result.message);
          return;
        }
        router.refresh();
      }
    } catch {
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="flex max-w-xl flex-col gap-4">
      {error ? (
        <Alert tone="error" title="خطا">
          {error}
        </Alert>
      ) : null}

      <FormField id="type" label="نوع تراکنش">
        <select
          id="type"
          className="h-11 w-full border border-ink/25 bg-paper px-3 text-sm"
          value={type}
          onChange={(e) => setType(e.target.value as TransactionType)}
        >
          {(Object.keys(TRANSACTION_TYPE_LABELS_FA) as TransactionType[]).map(
            (t) => (
              <option key={t} value={t}>
                {TRANSACTION_TYPE_LABELS_FA[t]}
              </option>
            ),
          )}
        </select>
      </FormField>

      {type === "INCOME" ? (
        <FormField id="incomeCategory" label="دسته درآمد">
          <select
            id="incomeCategory"
            className="h-11 w-full border border-ink/25 bg-paper px-3 text-sm"
            value={incomeCategory}
            onChange={(e) =>
              setIncomeCategory(e.target.value as IncomeCategory)
            }
          >
            {(Object.keys(INCOME_CATEGORY_LABELS_FA) as IncomeCategory[]).map(
              (c) => (
                <option key={c} value={c}>
                  {INCOME_CATEGORY_LABELS_FA[c]}
                </option>
              ),
            )}
          </select>
        </FormField>
      ) : (
        <FormField id="expenseCategory" label="دسته هزینه">
          <select
            id="expenseCategory"
            className="h-11 w-full border border-ink/25 bg-paper px-3 text-sm"
            value={expenseCategory}
            onChange={(e) =>
              setExpenseCategory(e.target.value as ExpenseCategory)
            }
          >
            {(Object.keys(EXPENSE_CATEGORY_LABELS_FA) as ExpenseCategory[]).map(
              (c) => (
                <option key={c} value={c}>
                  {EXPENSE_CATEGORY_LABELS_FA[c]}
                </option>
              ),
            )}
          </select>
        </FormField>
      )}

      <FormField id="amount" label="مبلغ (تومان)">
        <Input
          id="amount"
          type="number"
          dir="ltr"
          required
          min={1}
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />
      </FormField>

      <FormField id="paymentMethod" label="روش پرداخت">
        <select
          id="paymentMethod"
          className="h-11 w-full border border-ink/25 bg-paper px-3 text-sm"
          value={paymentMethod}
          onChange={(e) => {
            const m = e.target.value as PaymentMethod;
            setPaymentMethod(m);
            if (m === "CASH") setCheckDueDate("");
          }}
        >
          {(Object.keys(PAYMENT_METHOD_LABELS_FA) as PaymentMethod[]).map(
            (m) => (
              <option key={m} value={m}>
                {PAYMENT_METHOD_LABELS_FA[m]}
              </option>
            ),
          )}
        </select>
      </FormField>

      {paymentMethod === "CHECK" ? (
        <FormField id="checkDueDate" label="سررسید چک" hint="برای چک الزامی است.">
          <DatePickerInput
            id="checkDueDate"
            value={checkDueDate}
            onChange={setCheckDueDate}
            required
          />
        </FormField>
      ) : null}

      <FormField id="companyId" label="شرکت">
        <select
          id="companyId"
          className="h-11 w-full border border-ink/25 bg-paper px-3 text-sm"
          value={companyId}
          onChange={(e) => setCompanyId(e.target.value)}
        >
          <option value="">—</option>
          {companies.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </FormField>

      <FormField id="companyLabel" label="برچسب شرکت (آزاد)">
        <Input
          id="companyLabel"
          className="font-sans tracking-normal"
          value={companyLabel}
          onChange={(e) => setCompanyLabel(e.target.value)}
        />
      </FormField>

      <FormField id="projectId" label="پروژه (اختیاری)">
        <select
          id="projectId"
          className="h-11 w-full border border-ink/25 bg-paper px-3 text-sm"
          value={projectId}
          onChange={(e) => setProjectId(e.target.value)}
        >
          <option value="">—</option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </FormField>

      <FormField id="description" label="توضیحات">
        <textarea
          id="description"
          rows={3}
          className="w-full border border-ink/25 bg-paper px-3 py-2 text-sm"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </FormField>

      <div className="flex gap-2">
        <Button type="submit" loading={loading}>
          {mode === "create" ? "ثبت تراکنش" : "ذخیره تغییرات"}
        </Button>
        <Button
          type="button"
          variant="secondary"
          onClick={() => router.push("/admin/financial")}
        >
          انصراف
        </Button>
      </div>
    </form>
  );
}
