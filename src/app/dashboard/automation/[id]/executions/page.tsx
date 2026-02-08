'use client';

import { useParams } from 'next/navigation';
import { AuthGuard } from 'src/auth/guard';
import ExecutionList from 'src/sections/automation/components/execution-list';

export default function ExecutionsPage() {
  const params = useParams();
  const automationId = params.id as string;

  return (
    <AuthGuard>
      <ExecutionList automationId={automationId} />
    </AuthGuard>
  );
}
