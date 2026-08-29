"use client";

import { useRouter } from "next/navigation";

import {
  PrivateMediaGallery,
  type PrivateMediaItem,
} from "@/components/media/private-media-gallery";
import {
  deleteProjectFileAction,
  uploadProjectFileAction,
} from "@/lib/actions/organizations";

type Props = {
  projectId: string;
  files: PrivateMediaItem[];
  canEdit: boolean;
};

export function ProjectMediaPanel({ projectId, files, canEdit }: Props) {
  const router = useRouter();

  return (
    <section className="border border-ink/20 p-4">
      <h2 className="mb-3 font-mono text-[10px] text-ink-soft">{"// MEDIA"}</h2>
      <PrivateMediaGallery
        files={files}
        canEdit={canEdit}
        hint="عکس، فیلم (mp4/webm) یا سند — حداکثر ۱۰۰ مگابایت."
        fileUrl={(fileId, disposition) =>
          `/api/admin/organizations/projects/files/${fileId}?disposition=${disposition}`
        }
        onUpload={async (file) => {
          const form = new FormData();
          form.set("file", file);
          const result = await uploadProjectFileAction(projectId, form);
          if (result.ok) router.refresh();
          return result;
        }}
        onDelete={async (fileId) => {
          const result = await deleteProjectFileAction(projectId, fileId);
          if (result.ok) router.refresh();
          return result;
        }}
      />
    </section>
  );
}
