"use client";

import { Toaster } from "sonner";

export function AppToaster() {
  return (
    <Toaster
      position="top-center"
      visibleToasts={3}
      expand
      gap={10}
      offset="16px"
      mobileOffset="12px"
      swipeDirections={["top", "left", "right"]}
      duration={Infinity}
      closeButton={false}
      theme="light"
    />
  );
}
