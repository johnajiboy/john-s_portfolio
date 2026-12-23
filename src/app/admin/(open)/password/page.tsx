import { Suspense } from "react";
import { AccountForm } from "@/components/admin/AccountForm";
import { requireAdmin } from "@/lib/admin";

export default function PasswordPage() {
  return (
    <>
      <h1 className="ad-enter-title">New password</h1>
      <Suspense fallback={<p className="ad-enter-lead">Loading…</p>}>
        <NewPassword />
      </Suspense>
    </>
  );
}

async function NewPassword() {
  const { email } = await requireAdmin();
  return (
    <>
      <p className="ad-enter-lead">For {email}. At least 12 characters.</p>
      <AccountForm kind="password" />
    </>
  );
}
