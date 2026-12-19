"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";

import { ROUTES } from "@/constants/routes";
import { LOGIN_RETURN_PARAMS } from "@/constants/session";
import { useFullPageNavigation } from "@/hooks/useFullPageNavigation";
import { fetchPlatformAdmin, fetchStaffContext } from "@/lib/api";
import { safeNextPath } from "@/lib/loginReturn";

/** Who is logged in on each side (it fails when nobody is), and their home page. */
const SIDES = {
  office: { load: () => fetchStaffContext(), homePath: ROUTES.home },
  platform: { load: () => fetchPlatformAdmin(), homePath: ROUTES.platformHome },
} as const;

type GoHomeIfLoggedInProps = {
  side: keyof typeof SIDES;
  /** The login page, shown only when nobody is logged in. */
  children: ReactNode;
};

/**
 * A login page is for people who aren't logged in (owner, 2026-12-19): someone already logged in
 * here, for example from a link in an email, goes straight to their home page, or to the page in
 * `?next=` when it is on this site. Nothing shows while it checks; any failure (not logged in, no
 * account here, a server error) shows the login page.
 */
export function GoHomeIfLoggedIn({ side, children }: GoHomeIfLoggedInProps) {
  const params = useSearchParams();
  const navigate = useFullPageNavigation();
  const [isLoginShown, setIsLoginShown] = useState(false);
  const { load, homePath } = SIDES[side];
  const target = safeNextPath(params.get(LOGIN_RETURN_PARAMS.next)) ?? homePath;

  useEffect(() => {
    let isCancelled = false;
    load().then(
      () => {
        if (!isCancelled) navigate(target);
      },
      () => {
        if (!isCancelled) setIsLoginShown(true);
      },
    );
    return () => {
      isCancelled = true;
    };
  }, [load, navigate, target]);

  return isLoginShown ? children : null;
}
