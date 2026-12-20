import type { RouteObject } from "react-router";

export const appRoutes: RouteObject[] = new Proxy([] as RouteObject[], {
  get() {
    throw new Error("VortexNotImplemented");
  },
});
