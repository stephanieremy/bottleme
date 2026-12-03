import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Bottle } from "./schema";
import { API_BASE_URL } from "../constants/api";

const BOTTLE_QUERY = "bottles";

const _getAllBottles = async (archived?: boolean): Promise<Array<Bottle>> => {
  const query = archived !== undefined ? `?archived=${archived}` : "";
  const response = await fetch(`${API_BASE_URL}/bottle${query}`, {
    method: "GET",
    credentials: "include",
  });
  if (!response.ok) throw new Error("Impossible de charger les bouteilles.");
  return response.json();
};

const _getBottle = async (id: string): Promise<Bottle> => {
  const response = await fetch(`${API_BASE_URL}/bottle/${id}`, {
    method: "GET",
    credentials: "include",
  });
  if (!response.ok) throw new Error("Impossible de charger la bouteille.");
  return response.json();
};

const _createBottle = async (bottle: Omit<Bottle, "id">): Promise<Bottle> => {
  const response = await fetch(`${API_BASE_URL}/bottle`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(bottle),
  });
  if (!response.ok) throw new Error("Impossible d’ajouter la bouteille.");
  return response.json();
};

const _updateTasting = async ({ id, ...tasting }: { id: string; quantity: number; notes: string | null; cuvee?: string }): Promise<Bottle> => {
  const response = await fetch(`${API_BASE_URL}/bottle/${id}/tasting`, {
    method: "PATCH",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(tasting),
  });
  if (!response.ok) throw new Error("Impossible d’enregistrer la dégustation.");
  return response.json();
};

const _deleteBottle = async (id: string): Promise<void> => {
  const response = await fetch(`${API_BASE_URL}/bottle/${id}`, {
    method: "DELETE",
    credentials: "include",
  });
  if (!response.ok) throw new Error("Impossible de supprimer la bouteille.");
};

export function useBottleList(archived?: boolean) {
  return useQuery({
    queryKey: [BOTTLE_QUERY, { archived }],
    queryFn: () => _getAllBottles(archived),
    staleTime: Infinity,
  });
}

export function useBottlesService(id?: string, archived?: boolean) {
  const queryClient = useQueryClient();
  const getAllBottles = useBottleList(archived);

  const getBottle = useQuery({
    queryKey: [BOTTLE_QUERY, id],
    queryFn: () => _getBottle(id!),
    enabled: !!id,
    staleTime: Infinity,
  });

  const createBottle = useMutation({
    mutationFn: _createBottle,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: [BOTTLE_QUERY] }),
  });

  const updateTasting = useMutation({
    mutationFn: _updateTasting,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: [BOTTLE_QUERY] }),
  });

  const deleteBottle = useMutation({
    mutationFn: _deleteBottle,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: [BOTTLE_QUERY] }),
  });

  return {
    getAllBottles,
    getBottle,
    createBottle,
    updateTasting,
    deleteBottle,
  };
}
