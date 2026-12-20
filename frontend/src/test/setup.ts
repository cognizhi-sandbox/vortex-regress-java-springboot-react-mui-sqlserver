import { cleanup, configure } from "@testing-library/react";
import { afterEach, vi } from "vitest";

// A CI runner is slower than an agent's machine, and a busy one slower again: the first test of a
// page whose parts load through React.lazy waited past Testing Library's 1 s default for findBy and
// waitFor on GitHub, while the agent's run passed. 5 s keeps a real failure prompt.
configure({ asyncUtilTimeout: 5000 });

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});
