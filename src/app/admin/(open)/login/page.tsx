import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AccountForm } from "@/components/admin/AccountForm";
import { getAdmin } from "@/lib/admin";

/** The form shows at once; the check for an existing login follows. */
export default function LoginPage() {
  return (
    <>
      <h1 className="ad-enter-title">Sign in</h1>
      <p className="ad-enter-lead">Manage the videos and text on your site.</p>
      <AccountForm kind="signIn" />
      <Suspense fallback={null}>
        <AlreadySignedIn />
      </Suspense>
    </>
  );
}

async function AlreadySignedIn() {
  if (await getAdmin()) redirect("/admin");
  return null;
}
