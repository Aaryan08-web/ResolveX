import { AuthSplitLayout } from "@/components/forms/AuthSplitLayout";
import { AuthFormShell } from "@/components/forms/AuthFormShell";

export default function LoginPage() {
  return (
    <AuthSplitLayout variant="citizen">
      <AuthFormShell mode="login" />
    </AuthSplitLayout>
  );
}
