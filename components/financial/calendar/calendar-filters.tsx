type Props = {
  values: Record<string, string | undefined>;
};

export function CheckCalendarFilters({ values }: Props) {
  return (
    <form
      action="/admin/financial/forecast"
      className="grid gap-3 border border-ink/20 p-3 md:grid-cols-2 xl:grid-cols-4"
    >
      <input type="hidden" name="view" value={values.view ?? "month"} />
      <label className="flex flex-col gap-1 text-sm">
        <span className="text-ink-soft">سال شمسی</span>
        <input
          name="year"
          inputMode="numeric"
          defaultValue={values.year}
          className="border border-ink/20 bg-paper px-3 py-2"
        />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        <span className="text-ink-soft">ماه</span>
        <input
          name="month"
          inputMode="numeric"
          min={1}
          max={12}
          defaultValue={values.month}
          className="border border-ink/20 bg-paper px-3 py-2"
        />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        <span className="text-ink-soft">نوع چک</span>
        <select
          name="type"
          defaultValue={values.type ?? ""}
          className="border border-ink/20 bg-paper px-3 py-2"
        >
          <option value="">همه</option>
          <option value="INCOME">درآمد</option>
          <option value="EXPENSE">هزینه</option>
        </select>
      </label>
      <div className="flex items-end">
        <button
          type="submit"
          className="w-full border border-blueprint bg-blueprint px-3 py-2 text-sm text-paper"
        >
          اعمال فیلتر
        </button>
      </div>
    </form>
  );
}
