import { ReactNode, useEffect } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ThemeModeProvider } from "../helpers/themeMode";
import { themePreference } from "../helpers/themePreference";
import { TooltipProvider } from "./Tooltip";
import { Toaster } from "./Toaster";
import { ScrollToHashElement } from "./ScrollToHashElement";
import { WidgetSync } from "./WidgetSync";
import { ConfirmHost } from "./ConfirmDialog";
import { Onboarding } from "./Onboarding";
import { DailyCheck } from "./DailyCheck";
import { BackButtonBridge } from "../helpers/backButton";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000, // 1 minute “fresh” window
    },
  },
});

export const GlobalContextProviders = ({
  children,
}: {
  children: ReactNode;
}) => {
  useEffect(() => {
    themePreference.restore();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeModeProvider>
        <ScrollToHashElement />
        <WidgetSync />
        <BackButtonBridge />
        <TooltipProvider>
          {children}
          {/* Renders every toast(...) from helpers/toast. Mounted once, here. */}
          <Toaster />
          <Onboarding />
          <DailyCheck />
          <ConfirmHost />
        </TooltipProvider>
      </ThemeModeProvider>
    </QueryClientProvider>
  );
};

