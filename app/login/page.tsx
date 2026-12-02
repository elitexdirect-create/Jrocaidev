"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function Login() {
  const router = useRouter();
  useEffect(() => { router.replace("/"); }, [router]);
  return <main className="loginpage"><section className="loginbox"><div className="brandmark">J</div><p className="eyebrow">J-ROC AI · SECURE ACCESS</p><h1>Cloudflare Access</h1><p className="loginhint">Sign-in is handled securely by Cloudflare Access. If you are not redirected, open the protected J-ROC workspace URL and complete its email verification.</p></section></main>;
}
