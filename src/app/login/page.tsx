import { Suspense } from "react";

import { OfficeGate } from "@/components/features/consultancy/OfficeGate";
import { GoHomeIfLoggedIn } from "@/components/features/auth/GoHomeIfLoggedIn";
import { AuthLayout } from "@/components/features/auth/AuthLayout";
import { LoginForm } from "@/components/features/auth/LoginForm";
import { OfficeLoginForm } from "@/components/features/auth/OfficeLoginForm";
import { ConsultancyBrand } from "@/components/features/consultancy/ConsultancyBrand";
import { LABELS, MESSAGES } from "@/constants/messages";

export default function LoginPage() {
  return (
    <OfficeGate>
      {/* Someone already logged in here goes to Home, or the page in `?next=`. */}
      <Suspense fallback={null}>
        <GoHomeIfLoggedIn side="office">
          <AuthLayout
            brand={<ConsultancyBrand isWelcome />}
            title={LABELS.logIn}
            intro={MESSAGES.logInIntro}
          >
            <Suspense fallback={<LoginForm />}>
              <OfficeLoginForm />
            </Suspense>
          </AuthLayout>
        </GoHomeIfLoggedIn>
      </Suspense>
    </OfficeGate>
  );
}
