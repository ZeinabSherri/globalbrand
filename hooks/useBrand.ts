import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { Brand, CreateBrandForm } from "@/types";

async function fetchBrands(): Promise<Brand[]> {
  const res = await fetch("/api/brands");
  if (!res.ok) throw new Error("Failed to fetch brands");
  return res.json();
}

async function fetchBrand(id: string): Promise<Brand> {
  const res = await fetch(`/api/brands/${id}`);
  if (!res.ok) throw new Error("Brand not found");
  return res.json();
}

export function useBrands() {
  return useQuery({ queryKey: ["brands"], queryFn: fetchBrands });
}

export function useBrand(id: string) {
  return useQuery({ queryKey: ["brand", id], queryFn: () => fetchBrand(id), enabled: !!id });
}

export function useCreateBrand() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (form: CreateBrandForm): Promise<Brand> => {
      const res = await fetch("/api/brands", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error("Failed to create brand");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["brands"] });
    },
  });
}
