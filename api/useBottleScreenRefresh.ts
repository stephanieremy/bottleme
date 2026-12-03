import { useCallback } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { AppState } from "react-native";
import type { RefetchOptions } from "@tanstack/react-query";

type Refetch = (options?: RefetchOptions) => Promise<unknown>;

export function useBottleScreenRefresh(refetch: Refetch) {
  const refresh = useCallback(() => {
    void refetch({ cancelRefetch: false });
  }, [refetch]);

  useFocusEffect(useCallback(() => {
    refresh();
    const subscription = AppState.addEventListener("change", (status) => {
      if (status === "active") refresh();
    });

    return () => subscription.remove();
  }, [refresh]));

  return refresh;
}
