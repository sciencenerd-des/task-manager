import { describe, expect, it, vi } from "vitest";
import { unstable_doesMiddlewareMatch } from "next/experimental/testing/server";
import { authkitMiddleware } from "@workos-inc/authkit-nextjs";
import proxy, { config } from "./proxy";

vi.mock("@workos-inc/authkit-nextjs", () => ({
  authkitMiddleware: vi.fn(() => () => new Response()),
}));

describe("Next.js auth proxy", () => {
  it("keeps WorkOS enabled and the public route allowlist narrow", () => {
    expect(typeof proxy).toBe("function");
    expect(authkitMiddleware).toHaveBeenCalledWith({
      middlewareAuth: {
        enabled: true,
        unauthenticatedPaths: ["/", "/login", "/register", "/callback"],
      },
    });
  });

  it.each(["/", "/login", "/register", "/callback", "/dashboard", "/project/id", "/settings", "/api/status", "/trpc/example"])(
    "runs WorkOS on %s",
    (url) => expect(unstable_doesMiddlewareMatch({ config, url })).toBe(true),
  );

  it.each(["/_next/static/chunk.js", "/favicon.ico", "/images/logo.png"])(
    "skips static asset %s",
    (url) => expect(unstable_doesMiddlewareMatch({ config, url })).toBe(false),
  );
});
