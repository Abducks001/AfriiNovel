import { beforeEach, describe, expect, it, vi } from "vitest";

const auth = vi.hoisted(() => ({ getCurrentSession: vi.fn() }));
const db = vi.hoisted(() => ({ updateNovelStatus: vi.fn(), changeUserRole: vi.fn(), notifyNovelStatus: vi.fn() }));
vi.mock("@/lib/auth", () => auth);
vi.mock("@/lib/db", () => db);
vi.mock("@/lib/audit", () => ({ writeAudit: vi.fn() }));
vi.mock("@/lib/prisma", () => ({ prisma: {} }));

import { PATCH as updateStatus } from "@/app/api/admin/novels/[id]/status/route";
import { PATCH as changeRole } from "@/app/api/admin/users/[id]/role/route";

describe("server-side authorization boundaries", () => {
  beforeEach(() => vi.clearAllMocks());

  it.each([
    [{ userId: "reader-1", role: "READER" }, 401],
    [{ userId: "publisher-1", role: "PUBLISHER" }, 401],
    [null, 401],
  ])("blocks non-admin access to admin novel status changes", async (session, status) => {
    auth.getCurrentSession.mockResolvedValue(session);
    const response = await updateStatus(new Request("http://localhost/api/admin/novels/novel-1/status", { method: "PATCH", body: JSON.stringify({ status: "PUBLISHED" }) }), { params: Promise.resolve({ id: "novel-1" }) });
    expect(response.status).toBe(status);
    expect(db.updateNovelStatus).not.toHaveBeenCalled();
  });

  it("allows admins to change a novel status after validation", async () => {
    const session = { userId: "admin-1", role: "ADMIN" };
    auth.getCurrentSession.mockResolvedValue(session);
    db.updateNovelStatus.mockResolvedValue({ id: "novel-1", authorId: "publisher-1", title: "Novel" });
    const response = await updateStatus(new Request("http://localhost/api/admin/novels/novel-1/status", { method: "PATCH", body: JSON.stringify({ status: "PUBLISHED" }) }), { params: Promise.resolve({ id: "novel-1" }) });
    expect(response.status).toBe(200);
    expect(db.updateNovelStatus).toHaveBeenCalled();
  });

  it("blocks readers from changing user roles", async () => {
    auth.getCurrentSession.mockResolvedValue({ userId: "reader-1", role: "READER" });
    const response = await changeRole(new Request("http://localhost/api/admin/users/user-2/role", { method: "PATCH", body: JSON.stringify({ role: "ADMIN" }) }), { params: Promise.resolve({ id: "user-2" }) });
    expect(response.status).toBe(401);
    expect(db.changeUserRole).not.toHaveBeenCalled();
  });
});
