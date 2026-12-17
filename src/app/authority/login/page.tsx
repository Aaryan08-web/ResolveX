import { AuthSplitLayout } from "@/components/forms/AuthSplitLayout";
import { AuthFormShell } from "@/components/forms/AuthFormShell";

export default function AuthorityLoginPage() {
  return (
    <AuthSplitLayout variant="authority">
      <AuthFormShell mode="authority-login" />
    </AuthSplitLayout>
  );
}
