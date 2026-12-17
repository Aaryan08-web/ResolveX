import { AuthSplitLayout } from "@/components/forms/AuthSplitLayout";
import { AuthFormShell } from "@/components/forms/AuthFormShell";

export default function ForgotPasswordPage() {
  return (
    <AuthSplitLayout variant="citizen">
      <AuthFormShell mode="forgot-password" />
    </AuthSplitLayout>
  );
}
