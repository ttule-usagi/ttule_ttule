import { Suspense } from 'react';

import ForbiddenRedirect from '@/components/features/invite/ForbiddenRedirect';
import InviteEditorHandler from '@/components/features/invite/InviteEditorHandler';
import OverviewContainer from '@/components/features/plan/plan-detail/OverviewContainer';
import PlanDetailContainer from '@/components/features/plan/plan-detail/PlanDetailContainer';
import VerticalContainer from '@/components/features/plan/plan-detail/VerticalContainer';
import ViewParamSync from '@/components/features/plan/ViewParamSync';
import { planDetailQueryOptions } from '@/hooks/plan/useGetPlanDetail';
import { getPlanDetail } from '@/lib/actions/api/plan';
import { auth } from '@/lib/utils/auth';
import { getSharedQueryClient } from '@/lib/utils/getSharedQueryClient';
import { handleInviteAccess } from '@/lib/utils/invite/handleInviteAcess';
import { isPlanView, PlanView } from '@/lib/utils/planView';
import { supabaseAdmin, supabaseUser } from '@/lib/utils/supabase';
import { RpcError } from '@/types/errors';

const VIEWS = {
  default: PlanDetailContainer,
  vertical: VerticalContainer,
  overview: OverviewContainer,
} satisfies Record<PlanView, React.ComponentType<{ planId: string; hasSession: boolean }>>;

export default async function PlanDetail({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ invite_token?: string; view?: string }>;
}) {
  const { id } = await params;
  const { invite_token: inviteToken, view } = await searchParams;

  const queryClient = getSharedQueryClient();
  const session = await auth();
  const supabase = session ? await supabaseUser() : supabaseAdmin;

  await handleInviteAccess({
    inviteToken,
    session,
    resourceId: id,
    resourceType: 'plan',
  });

  try {
    // 헤더 조회에서 FORBIDDEN을 바로 판단
    await queryClient.fetchQuery({
      ...planDetailQueryOptions(id),
      queryFn: () => getPlanDetail({ supabase, planId: id }),
    });
  } catch (error) {
    if (error instanceof RpcError && error.message === 'FORBIDDEN') {
      return <ForbiddenRedirect />;
    }
    throw error;
  }

  const currentView: PlanView = isPlanView(view) ? view : 'default';
  const View = VIEWS[currentView];

  return (
    <>
      <Suspense fallback={null}>
        <InviteEditorHandler hasInviteToken={!!inviteToken} />
        <ViewParamSync />
      </Suspense>
      <View
        planId={id}
        hasSession={!!session}
      />
    </>
  );
}
