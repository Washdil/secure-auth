const request = require("supertest");
// Assuming app is exported separately for testability — would refactor
// server.js to export `app` without calling listen() in a real project.

describe("Auth routes", () => {
  it("should reject registration with missing fields", async () => {
    const res = await request("http://localhost:8000")
      .post("/api/auth/register")
      .send({ email: "test@test.com" });
    expect(res.statusCode).toBe(400);
  });

  it("should reject login with wrong credentials", async () => {
    const res = await request("http://localhost:8000")
      .post("/api/auth/login")
      .send({ email: "nouser@test.com", password: "wrongpass" });
    expect(res.statusCode).toBe(401);
  });
});

describe("Protected route", () => {
  it("should reject access to protected route without token", async () => {
    const res = await request("http://localhost:8000").post("/api/auth/me");
    expect(res.statusCode).toBe(401);
  });
});

describe("Logout route", () => {
  it("should log out the user", async () => {
    const res = await request("http://localhost:8000").post("/api/auth/logout");
    expect(res.statusCode).toBe(200);
  });
});
