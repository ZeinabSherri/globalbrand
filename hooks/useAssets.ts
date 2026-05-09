import { useQuery } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client";
import type { Asset } from "@/types";

export function useAssets(brandId: string) {
  return useQuery<Asset[]>({
    queryKey: ["assets", brandId],
    queryFn: async () => {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("assets")
        .select("*")
        .eq("brand_id", brandId)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
    enabled: !!brandId,
  });
}
