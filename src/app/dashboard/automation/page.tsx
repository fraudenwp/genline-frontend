import { AuthGuard } from "src/auth/guard";
import AutomationList from "src/sections/automation/components/automation-list";

export default function AutomationPage() {
  return (
    <AuthGuard>
      <AutomationList />
    </AuthGuard>
  );
}
