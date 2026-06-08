"use client";

import NextLink from "next/link";
import { useParams as useNextParams, usePathname, useRouter } from "next/navigation";
import type { ComponentProps, ReactNode } from "react";

export function Link({
  to,
  href,
  children,
  ...props
}: Omit<ComponentProps<typeof NextLink>, "href"> & {
  to?: string;
  href?: string;
  children: ReactNode;
}) {
  return (
    <NextLink href={href ?? to ?? "/"} {...props}>
      {children}
    </NextLink>
  );
}

export function useLocation() {
  return { pathname: usePathname() };
}

export function useParams<T extends Record<string, string | undefined>>() {
  return useNextParams() as T;
}

export function useNavigate() {
  const router = useRouter();
  return (target: string | number) => {
    if (typeof target === "number") {
      router.back();
      return;
    }
    router.push(target);
  };
}

