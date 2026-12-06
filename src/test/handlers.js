
import { http, HttpResponse } from "msw";

export const handlers = [
  http.post(/\/auth\/login$/, async ({ request }) => {
    const body = await request.json();

    if (body.email === "test@example.com" && body.password === "123456") {
      return HttpResponse.json({
        success: true,
        token: "test-token",
      });
    }

    return HttpResponse.json(
      { message: "Invalid credentials" },
      { status: 401 }
    );
  }),
];
