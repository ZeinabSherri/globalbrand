"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Trash2, Tag, ImageIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { formatFileSize, getAssetTypeLabel } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import { useQueryClient } from "@tanstack/react-query";
import type { Asset } from "@/types";

interface BrandVaultCardProps {
  asset: Asset;
}

export function BrandVaultCard({ asset }: BrandVaultCardProps) {
  const [deleting, setDeleting] = useState(false);
  const queryClient = useQueryClient();

  async function handleDelete() {
    if (!confirm("Remove this asset?")) return;
    setDeleting(true);
    const supabase = createClient();
    await supabase.storage.from("brand-assets").remove([asset.storage_path]);
    await supabase.from("assets").delete().eq("id", asset.id);
    await queryClient.invalidateQueries({ queryKey: ["assets", asset.brand_id] });
    setDeleting(false);
  }

  const isImage = asset.mime_type?.startsWith("image/");

  return (
    <Card className="group overflow-hidden transition-shadow hover:shadow-md">
      {/* Preview */}
      <div className="relative flex h-40 items-center justify-center bg-muted/50 p-4">
        {isImage ? (
          <Image
            src={asset.public_url}
            alt={asset.name}
            fill
            className="object-contain p-4"
            sizes="(max-width: 768px) 100vw, 300px"
          />
        ) : (
          <ImageIcon className="h-12 w-12 text-muted-foreground" />
        )}

        {/* Delete overlay */}
        <div className="absolute inset-0 flex items-center justify-center bg-background/80 opacity-0 transition-opacity group-hover:opacity-100">
          <Button
            variant="destructive"
            size="sm"
            onClick={handleDelete}
            loading={deleting}
          >
            <Trash2 className="h-4 w-4" />
            Remove
          </Button>
        </div>
      </div>

      <CardContent className="p-3">
        <p className="truncate text-sm font-medium" title={asset.name}>
          {asset.name}
        </p>
        <div className="mt-2 flex items-center justify-between gap-2">
          <Badge variant="secondary" className="flex items-center gap-1 text-xs">
            <Tag className="h-3 w-3" />
            {getAssetTypeLabel(asset.asset_type)}
          </Badge>
          {asset.file_size && (
            <span className="text-xs text-muted-foreground">
              {formatFileSize(asset.file_size)}
            </span>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
