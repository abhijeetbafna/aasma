import { beforeEach, describe, expect, it } from "vitest";
import { memoryDbReset } from "../local-db";
import {
  changePassword,
  createIdentity,
  hasCatchphrase,
  lock,
  removeCatchphrase,
  setCatchphrase,
  unlock,
  unlockWithCatchphrase,
} from "./identity";

const PASSWORD = "password-password";

beforeEach(() => {
  memoryDbReset();
  lock();
});

describe("catchphrase quick-unlock (this device only)", () => {
  it("unlocks with a catchphrase set after signup; wrong catchphrase is rejected", async () => {
    const created = await createIdentity({ email: "a@b.co", password: PASSWORD });
    expect(await hasCatchphrase()).toBe(false);

    await setCatchphrase("my-catch-123", PASSWORD);
    expect(await hasCatchphrase()).toBe(true);

    lock();
    const user = await unlockWithCatchphrase({ email: "a@b.co", catchphrase: "my-catch-123" });
    expect(user.id).toBe(created.user.id);

    lock();
    await expect(
      unlockWithCatchphrase({ email: "a@b.co", catchphrase: "wrong-catchphrase" }),
    ).rejects.toThrow(/Incorrect catchphrase/);
  });

  it("enforces the 8-character minimum and requires the current password", async () => {
    await createIdentity({ email: "a@b.co", password: PASSWORD });
    await expect(setCatchphrase("short", PASSWORD)).rejects.toThrow(/at least 8 characters/);
    await expect(setCatchphrase("long-enough-1", "wrong-password-1")).rejects.toThrow();
    expect(await hasCatchphrase()).toBe(false);
  });

  it("can be removed (password-authorized) and then no longer unlocks", async () => {
    await createIdentity({ email: "a@b.co", password: PASSWORD });
    await setCatchphrase("my-catch-123", PASSWORD);
    await removeCatchphrase(PASSWORD);
    expect(await hasCatchphrase()).toBe(false);

    lock();
    await expect(
      unlockWithCatchphrase({ email: "a@b.co", catchphrase: "my-catch-123" }),
    ).rejects.toThrow(/No catchphrase is set/);
  });

  it("survives a password change (separate wrapped vault)", async () => {
    const created = await createIdentity({ email: "a@b.co", password: PASSWORD });
    await setCatchphrase("my-catch-123", PASSWORD);
    await changePassword(PASSWORD, "brand-new-password-2");

    lock();
    const viaCatch = await unlockWithCatchphrase({ email: "a@b.co", catchphrase: "my-catch-123" });
    expect(viaCatch.id).toBe(created.user.id);

    lock();
    await expect(unlock({ email: "a@b.co", password: PASSWORD })).rejects.toThrow();
    const viaPassword = await unlock({ email: "a@b.co", password: "brand-new-password-2" });
    expect(viaPassword.id).toBe(created.user.id);
  });

  it("rotating the catchphrase invalidates the old one", async () => {
    await createIdentity({ email: "a@b.co", password: PASSWORD });
    await setCatchphrase("first-catch-1", PASSWORD);
    await setCatchphrase("second-catch-2", PASSWORD);

    lock();
    await expect(
      unlockWithCatchphrase({ email: "a@b.co", catchphrase: "first-catch-1" }),
    ).rejects.toThrow(/Incorrect catchphrase/);
    const user = await unlockWithCatchphrase({ email: "a@b.co", catchphrase: "second-catch-2" });
    expect(user.email).toBe("a@b.co");
  });
});
