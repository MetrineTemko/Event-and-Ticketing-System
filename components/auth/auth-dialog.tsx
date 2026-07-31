"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { LoginForm } from "@/app/(auth)/login/login-form";
import { SignupForm } from "@/app/(auth)/signup/signup-form";

type Mode = "login" | "signup" | null;

/**
 * Nav auth buttons that open login/signup in a centered modal (with a link to
 * switch between them). The /login and /signup pages still exist for direct
 * links and auth redirects.
 */
export function AuthDialog() {
  const [mode, setMode] = useState<Mode>(null);
  const isSignup = mode === "signup";

  return (
    <>
      <Button variant="ghost" size="sm" onClick={() => setMode("login")}>
        Log in
      </Button>
      <Button size="sm" onClick={() => setMode("signup")}>
        Sign up
      </Button>

      <Modal
        open={mode !== null}
        onClose={() => setMode(null)}
        title={isSignup ? "Create your account" : "Welcome back"}
        description={
          isSignup
            ? "Join DUNDA to RSVP for events and host your own."
            : "Log in to manage your events and tickets."
        }
      >
        {isSignup ? <SignupForm /> : <LoginForm />}

        <p className="mt-5 text-center text-sm text-muted">
          {isSignup ? (
            <>
              Already have an account?{" "}
              <button
                type="button"
                onClick={() => setMode("login")}
                className="font-medium text-primary hover:underline"
              >
                Log in
              </button>
            </>
          ) : (
            <>
              New here?{" "}
              <button
                type="button"
                onClick={() => setMode("signup")}
                className="font-medium text-primary hover:underline"
              >
                Create an account
              </button>
            </>
          )}
        </p>
      </Modal>
    </>
  );
}
