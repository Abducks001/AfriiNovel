"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";

export function ThemeProvider({
  children,
  attribute,
  defaultTheme,
  enableSystem,
}: {
  children: React.ReactNode;
  attribute: "class";
  defaultTheme: "system";
  enableSystem: boolean;
}) {
  return (
    <NextThemesProvider attribute={attribute} defaultTheme={defaultTheme} enableSystem={enableSystem}>
      {children}
    </NextThemesProvider>
  );
}
