import { createContext, useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { AppState } from "react-native";
import type { RefetchOptions } from "@tanstack/react-query";
import { useBottleList } from "../api/apiState";
import { readyToDrinkWines } from "./readyToDrink";

export const ReadyToDrinkContext = createContext<{
  wines: ReturnType<typeof readyToDrinkWines>;
  error: Error | null;
  isLoading: boolean;
  refetch: (options?: RefetchOptions) => Promise<unknown>;
  open: () => void;
} | null>(null);

export function ReadyToDrinkProvider({ open, children }: { open: () => void; children: ReactNode }) {
  const { data, error, isLoading, refetch } = useBottleList(false);
  const [today, setToday] = useState(() => new Date());
  const wines = useMemo(() => readyToDrinkWines(data ?? [], today), [data, today]);
  const openList = useCallback(() => {
    setToday(new Date());
    open();
  }, [open]);

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (status) => {
      if (status === "active") {
        setToday(new Date());
        void refetch({ cancelRefetch: false });
      }
    });
    return () => subscription.remove();
  }, [refetch]);

  return (
    <ReadyToDrinkContext.Provider value={{ wines, error, isLoading, refetch, open: openList }}>
      {children}
    </ReadyToDrinkContext.Provider>
  );
}
