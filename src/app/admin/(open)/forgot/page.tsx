import { Suspense } from "react";
import { AccountForm } from "@/components/admin/AccountForm";

const ASK = "Enter the email you sign in with, and a link to set a new password is sent to it.";

export default function ForgotPage({ searchParams }: PageProps<"/admin/forgot">) {
  return (
    <>
      <h1 className="ad-enter-title">Reset password</h1>
      <p className="ad-enter-lead">
        <Suspense fallback={ASK}>
          <Reason searchParams={searchParams} />
        </Suspense>
      </p>
      <AccountForm kind="reset" />
    </>
  );
}

async function Reason({ searchParams }: Pick<PageProps<"/admin/forgot">, "searchParams">) {
  const { expired } = await searchParams;
  return expired
    ? "That link has run out, was already used, or was opened in a different browser. Ask for a new one here."
    : ASK;
}
