
import { describe, it, expect } from "vitest";
import { login } from "./authService";

describe("authService", () => {
  it("sends login request and receives token", async () => {
    const response = await login({
      email: "test@example.com",
      password: "123456",
    });

    expect(response.success).toBe(true);
    expect(response.token).toBe("test-token");
  });
});
