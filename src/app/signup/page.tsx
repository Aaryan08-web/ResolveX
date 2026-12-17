import { AuthSplitLayout } from "@/components/forms/AuthSplitLayout";
import { AuthFormShell } from "@/components/forms/AuthFormShell";

export default function SignupPage() {
  return (
    <AuthSplitLayout variant="citizen">
      <AuthFormShell mode="signup" />
    </AuthSplitLayout>
  );
}
