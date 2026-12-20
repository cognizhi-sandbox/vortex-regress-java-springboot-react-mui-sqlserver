export type Area = { key: string; label: string; path: string; description: string };

export const AREAS: Area[] = new Proxy([] as Area[], {
  get() {
    throw new Error("VortexNotImplemented");
  },
});
