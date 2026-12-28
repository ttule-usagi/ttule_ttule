import { useMutation, useQueryClient } from '@tanstack/react-query';

import { AddedPlanSchedule, addPlanSchedule } from '@/lib/actions/plan';
import { ActionResult, RpcError } from '@/types/errors';

interface UseAddPlanScheduleParams {
  planId: string;
}

export const useAddPlanSchedule = ({ planId }: UseAddPlanScheduleParams) => {
  const queryClient = useQueryClient();

  return useMutation<ActionResult<AddedPlanSchedule>, RpcError, void>({
    mutationFn: async () => {
      const result = await addPlanSchedule(planId);
      if (!result.success) throw new RpcError(result.error.message, result.error.code);
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['plan', planId] });
      queryClient.invalidateQueries({ queryKey: ['plan', 'list'] });
    },
  });
};
