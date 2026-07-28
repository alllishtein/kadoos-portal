"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { updateMessengerRoomAction } from "@/lib/actions/messenger";

type Props = {
  roomId: string;
  initial: {
    nameFa: string;
    postPolicy: "ALL_MEMBERS" | "ADMINS_ONLY";
  };
  disabled?: boolean;
};

export function MessengerRoomUpdateForm({
  roomId,
  initial,
  disabled = false,
}: Props) {
  const router = useRouter();
  const [nameFa, setNameFa] = useState(initial.nameFa);
  const [postPolicy, setPostPolicy] = useState(initial.postPolicy);
  const [error, setError] = useState<string>();
  const [success, setSuccess] = useState<string>();
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(undefined);
    setSuccess(undefined);

    const result = await updateMessengerRoomAction(roomId, {
      nameFa,
      postPolicy,
    });

    if (!result.ok) {
      setError(result.message);
      setLoading(false);
      return;
    }

    setSuccess("ذخیره شد.");
    setLoading(false);
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="flex max-w-xl flex-col gap-4">
      {error ? <Alert tone="error">{error}</Alert> : null}
      {success ? <Alert tone="info">{success}</Alert> : null}

      <FormField id="edit-room-name" label="نام اتاق">
        <Input
          id="edit-room-name"
          value={nameFa}
          onChange={(event) => setNameFa(event.target.value)}
          required
          disabled={disabled}
          maxLength={120}
        />
      </FormField>

      <FormField id="edit-room-policy" label="سیاست ارسال">
        <select
          id="edit-room-policy"
          value={postPolicy}
          onChange={(event) =>
            setPostPolicy(event.target.value as "ALL_MEMBERS" | "ADMINS_ONLY")
          }
          disabled={disabled}
          className="w-full border border-ink/25 bg-paper px-3 py-2 text-sm disabled:opacity-60"
        >
          <option value="ALL_MEMBERS">همه اعضا</option>
          <option value="ADMINS_ONLY">فقط مدیران</option>
        </select>
      </FormField>

      <Button type="submit" disabled={loading || disabled}>
        {loading ? "در حال ذخیره…" : "ذخیره تغییرات"}
      </Button>
    </form>
  );
}
