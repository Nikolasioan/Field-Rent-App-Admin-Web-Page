import { useQueryClient, type QueryKey } from "@tanstack/react-query";
import { useCallback } from "react";

import { useStepUp } from "@/auth/StepUpProvider";
import { useToast } from "@/components/Toast/Toaster";

/**
 * Wraps an admin action: asks for a fresh code when the API needs one, refreshes the affected
 * queries and shows a confirmation. Errors are re-thrown for the dialog to show.
 */
export function useAdminAction() {
  const { withStepUp } = useStepUp();
  const queryClient = useQueryClient();
  const toast = useToast();

  return useCallback(
    async <T,>(action: () => Promise<T>, options: { success: string; invalidate?: QueryKey[] }): Promise<T> => {
      const result = await withStepUp(action);
      await Promise.all(
        (options.invalidate ?? []).map((queryKey) => queryClient.invalidateQueries({ queryKey })),
      );
      toast(options.success);
      return result;
    },
    [withStepUp, queryClient, toast],
  );
}
