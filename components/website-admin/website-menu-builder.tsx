"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCmsToast } from "@/components/website-admin/cms-toast";
import {
  CmsConfirmButton,
  CmsEmptyState,
} from "@/components/website-admin/cms-ui";
import {
  deleteWebsiteMenuItemAction,
  upsertWebsiteMenuItemAction,
} from "@/lib/actions/website";

export type MenuItemRow = {
  id: string;
  menuId: string;
  parentId: string | null;
  label: string;
  href: string;
  sortOrder: number;
  isExternal: boolean;
  isVisible: boolean;
};

export type MenuRow = {
  id: string;
  location: string;
  title: string;
  items: MenuItemRow[];
};

export function WebsiteMenuBuilder({ menus }: { menus: MenuRow[] }) {
  const router = useRouter();
  const { toast } = useCmsToast();
  const [pending, startTransition] = useTransition();
  const [activeMenuId, setActiveMenuId] = useState(menus[0]?.id ?? "");
  const [dragId, setDragId] = useState<string | null>(null);

  const activeMenu = useMemo(
    () => menus.find((menu) => menu.id === activeMenuId) ?? menus[0],
    [menus, activeMenuId],
  );

  const roots = useMemo(() => {
    if (!activeMenu) return [];
    return activeMenu.items
      .filter((item) => !item.parentId)
      .sort((a, b) => a.sortOrder - b.sortOrder);
  }, [activeMenu]);

  function childrenOf(parentId: string) {
    if (!activeMenu) return [];
    return activeMenu.items
      .filter((item) => item.parentId === parentId)
      .sort((a, b) => a.sortOrder - b.sortOrder);
  }

  async function persistOrder(ordered: MenuItemRow[]) {
    for (let index = 0; index < ordered.length; index += 1) {
      const item = ordered[index];
      const result = await upsertWebsiteMenuItemAction({
        id: item.id,
        menuId: item.menuId,
        parentId: item.parentId,
        label: item.label,
        href: item.href,
        sortOrder: index,
        isExternal: item.isExternal,
        isVisible: item.isVisible,
      });
      if (!result.ok) {
        toast(result.message, "error");
        return;
      }
    }
    toast("ترتیب منو ذخیره شد.");
    router.refresh();
  }

  if (!activeMenu) {
    return (
      <CmsEmptyState
        title="منویی نیست"
        description="از داشبورد راه‌اندازی اولیه را اجرا کنید."
      />
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-2">
        {menus.map((menu) => (
          <button
            key={menu.id}
            type="button"
            className={
              menu.id === activeMenu.id
                ? "border border-ink/30 bg-paper px-3 py-1.5 text-sm font-medium"
                : "border border-transparent px-3 py-1.5 text-sm text-ink-soft hover:border-ink/15"
            }
            onClick={() => setActiveMenuId(menu.id)}
          >
            {menu.title}
          </button>
        ))}
      </div>

      <MenuItemForm
        menuId={activeMenu.id}
        parents={roots}
        onSaved={() => {
          toast("آیتم منو ذخیره شد.");
          router.refresh();
        }}
      />

      <ul className="space-y-2">
        {roots.map((item) => (
          <li key={item.id}>
            <MenuItemCard
              item={item}
              depth={0}
              dragId={dragId}
              pending={pending}
              onDragStart={() => setDragId(item.id)}
              onDropOn={async (targetId) => {
                if (!dragId || dragId === targetId || !activeMenu) return;
                const current = roots.filter((row) => row.id !== dragId);
                const moving = roots.find((row) => row.id === dragId);
                const targetIndex = current.findIndex((row) => row.id === targetId);
                if (!moving || targetIndex < 0) return;
                current.splice(targetIndex, 0, moving);
                setDragId(null);
                startTransition(() => persistOrder(current));
              }}
              childrenItems={childrenOf(item.id)}
            />
          </li>
        ))}
        {roots.length === 0 ? (
          <li>
            <CmsEmptyState title="آیتمی در این منو نیست" />
          </li>
        ) : null}
      </ul>
    </div>
  );
}

function MenuItemCard({
  item,
  depth,
  childrenItems,
  dragId,
  pending,
  onDragStart,
  onDropOn,
}: {
  item: MenuItemRow;
  depth: number;
  childrenItems: MenuItemRow[];
  dragId: string | null;
  pending: boolean;
  onDragStart: () => void;
  onDropOn: (targetId: string) => void;
}) {
  const router = useRouter();
  const { toast } = useCmsToast();

  return (
    <div style={{ marginInlineStart: depth * 16 }}>
      <div
        draggable
        onDragStart={onDragStart}
        onDragOver={(event) => event.preventDefault()}
        onDrop={() => onDropOn(item.id)}
        className={`flex flex-wrap items-center gap-2 border border-ink/15 bg-paper px-3 py-2 ${
          dragId === item.id ? "opacity-60" : ""
        }`}
      >
        <span className="cursor-grab text-ink-soft" aria-hidden="true">
          ⋮⋮
        </span>
        <span className="text-sm font-medium text-ink">{item.label}</span>
        <span className="font-mono text-xs text-ink-soft" dir="ltr">
          {item.href}
        </span>
        {!item.isVisible ? (
          <span className="text-xs text-ink-soft">مخفی</span>
        ) : null}
        {item.isExternal ? (
          <span className="text-xs text-ink-soft">تب جدید</span>
        ) : null}
        <div className="ms-auto flex gap-2">
          <CmsConfirmButton
            label="حذف"
            variant="danger"
            confirmMessage={`حذف «${item.label}»؟`}
            onConfirm={async () => {
              const result = await deleteWebsiteMenuItemAction(item.id);
              if (!result.ok) {
                toast(result.message, "error");
                return;
              }
              toast("حذف شد.");
              router.refresh();
            }}
          />
        </div>
      </div>
      {childrenItems.length > 0 ? (
        <ul className="mt-2 space-y-2">
          {childrenItems.map((child) => (
            <li key={child.id}>
              <MenuItemCard
                item={child}
                depth={depth + 1}
                childrenItems={[]}
                dragId={dragId}
                pending={pending}
                onDragStart={onDragStart}
                onDropOn={onDropOn}
              />
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

function MenuItemForm({
  menuId,
  parents,
  onSaved,
}: {
  menuId: string;
  parents: MenuItemRow[];
  onSaved: () => void;
}) {
  const { toast } = useCmsToast();
  const [pending, startTransition] = useTransition();

  return (
    <form
      className="grid gap-3 border border-ink/15 p-3 sm:grid-cols-2 lg:grid-cols-3"
      onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        startTransition(async () => {
          const result = await upsertWebsiteMenuItemAction({
            menuId,
            parentId: String(form.get("parentId") ?? "") || null,
            label: String(form.get("label") ?? "").trim(),
            href: String(form.get("href") ?? "").trim(),
            sortOrder: Number(form.get("sortOrder") ?? 0),
            isExternal: form.get("isExternal") === "on",
            isVisible: form.get("isVisible") === "on",
          });
          if (!result.ok) {
            toast(result.message, "error");
            return;
          }
          event.currentTarget.reset();
          onSaved();
        });
      }}
    >
      <h3 className="sm:col-span-2 lg:col-span-3 text-sm font-semibold">
        افزودن آیتم منو
      </h3>
      <label className="flex flex-col gap-1 text-sm">
        برچسب
        <Input name="label" required />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        لینک
        <Input name="href" required dir="ltr" placeholder="/services" />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        والد (تو در تو)
        <select name="parentId" className="h-11 border border-ink/25 bg-paper px-3">
          <option value="">بدون والد</option>
          {parents.map((item) => (
            <option key={item.id} value={item.id}>
              {item.label}
            </option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-1 text-sm">
        ترتیب
        <Input name="sortOrder" type="number" min={0} defaultValue={0} />
      </label>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="isVisible" defaultChecked />
        قابل نمایش
      </label>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="isExternal" />
        باز شدن در تب جدید
      </label>
      <div className="sm:col-span-2 lg:col-span-3">
        <Button type="submit" loading={pending}>
          افزودن
        </Button>
      </div>
    </form>
  );
}
