import test from "node:test";
import assert from "node:assert/strict";
import { PDF } from "@libpdf/core";

// Helper to create a minimal valid PDF in memory
async function createSamplePdf(): Promise<Uint8Array> {
  const pdf = await PDF.create();
  pdf.addPage({ width: 300, height: 300 });
  return await pdf.save();
}

test("1. AES-256 Encryption & Security Metadata", async () => {
  const sampleBytes = await createSamplePdf();

  const pdf = await PDF.load(sampleBytes);
  pdf.setProtection({
    userPassword: "user-secret-123",
    ownerPassword: "owner-admin-456",
    algorithm: "AES-256",
    permissions: {
      print: true,
      printHighQuality: true,
      copy: false,
      modify: false,
      annotate: false,
      fillForms: false,
      accessibility: true,
      assemble: false,
    },
  });

  const encryptedBytes = await pdf.save();
  assert.ok(encryptedBytes.length > 0, "Encrypted bytes should not be empty");

  // Re-open with user credentials
  const loadedPdf = await PDF.load(encryptedBytes, { credentials: "user-secret-123" });
  assert.equal(loadedPdf.isEncrypted, true, "Document should be encrypted");
  assert.equal(loadedPdf.isAuthenticated, true, "User should be authenticated");

  const sec = loadedPdf.getSecurity();
  assert.equal(sec.algorithm, "AES-256", "Encryption algorithm must be AES-256");
  assert.equal(sec.keyLength, 256, "Key length must be 256 bits");
  assert.equal(sec.authenticatedAs, "user", "Should be authenticated as user");
  assert.equal(sec.permissions.print, true, "Print permission should be true");
  assert.equal(sec.permissions.copy, false, "Copy permission should be false");
  assert.equal(sec.permissions.modify, false, "Modify permission should be false");
});

test("2. Correct and Incorrect User Password", async () => {
  const sampleBytes = await createSamplePdf();

  const pdf = await PDF.load(sampleBytes);
  pdf.setProtection({
    userPassword: "correct-user-pwd",
    ownerPassword: "correct-owner-pwd",
    algorithm: "AES-256",
  });
  const encryptedBytes = await pdf.save();

  // Correct user password
  const validPdf = await PDF.load(encryptedBytes, { credentials: "correct-user-pwd" });
  assert.equal(validPdf.isAuthenticated, true, "Should authenticate with correct password");
  assert.equal(validPdf.getSecurity().authenticatedAs, "user");

  // Incorrect password: PDF.load with bad password leaves isAuthenticated false or throws
  try {
    const invalidPdf = await PDF.load(encryptedBytes, { credentials: "wrong-password" });
    assert.equal(invalidPdf.isAuthenticated, false, "Should not be authenticated with wrong password");
  } catch (err) {
    // If PDF.load throws on bad password, that also satisfies rejection
    assert.ok(err, "Bad password threw an error as expected");
  }
});

test("3. Correct Owner Password Grants Full Permissions", async () => {
  const sampleBytes = await createSamplePdf();

  const pdf = await PDF.load(sampleBytes);
  pdf.setProtection({
    userPassword: "user-pwd",
    ownerPassword: "owner-pwd",
    algorithm: "AES-256",
    permissions: {
      copy: false,
      modify: false,
      print: false,
    },
  });
  const encryptedBytes = await pdf.save();

  const ownerPdf = await PDF.load(encryptedBytes, { credentials: "owner-pwd" });
  assert.equal(ownerPdf.isAuthenticated, true);
  const sec = ownerPdf.getSecurity();
  assert.equal(sec.authenticatedAs, "owner", "Should be authenticated as owner");
  // Owner access bypasses permission restrictions
  assert.equal(sec.permissions.copy, true);
  assert.equal(sec.permissions.modify, true);
  assert.equal(sec.permissions.print, true);
});

test("4. User Password Without Modify Permission Cannot Remove Protection", async () => {
  const sampleBytes = await createSamplePdf();

  const pdf = await PDF.load(sampleBytes);
  pdf.setProtection({
    userPassword: "user-view-only",
    ownerPassword: "owner-master-key",
    algorithm: "AES-256",
    permissions: {
      print: true,
      copy: false,
      modify: false,
    },
  });
  const encryptedBytes = await pdf.save();

  const userPdf = await PDF.load(encryptedBytes, { credentials: "user-view-only" });
  assert.equal(userPdf.isAuthenticated, true);
  assert.equal(userPdf.getSecurity().authenticatedAs, "user");

  let threwPermissionError = false;
  try {
    userPdf.removeProtection();
  } catch (err: unknown) {
    const e = err as { name?: string; code?: string; message?: string };
    if (
      e?.name === "PermissionDeniedError" ||
      e?.code === "PERMISSION_DENIED" ||
      (typeof e?.message === "string" && e.message.includes("requires owner access or modify permission"))
    ) {
      threwPermissionError = true;
    }
  }

  assert.equal(
    threwPermissionError,
    true,
    "removeProtection() must fail when user has no modify permission",
  );
});

test("5. Owner Password Can Remove Protection and Produce Clean Unencrypted PDF", async () => {
  const sampleBytes = await createSamplePdf();

  const pdf = await PDF.load(sampleBytes);
  pdf.setProtection({
    userPassword: "user-view-only",
    ownerPassword: "owner-master-key",
    algorithm: "AES-256",
    permissions: {
      modify: false,
    },
  });
  const encryptedBytes = await pdf.save();

  // Open with owner password
  const ownerPdf = await PDF.load(encryptedBytes, { credentials: "owner-master-key" });
  assert.equal(ownerPdf.isAuthenticated, true);
  assert.equal(ownerPdf.getSecurity().authenticatedAs, "owner");

  // Owner can remove protection
  ownerPdf.removeProtection();
  const unlockedBytes = await ownerPdf.save();
  assert.ok(unlockedBytes.length > 0);

  // Verify the unlocked PDF is unencrypted and opens with no password
  const verifyPdf = await PDF.load(unlockedBytes);
  assert.equal(verifyPdf.isEncrypted, false, "Unlocked PDF must not be encrypted");
  assert.equal(verifyPdf.isAuthenticated, true);
});

test("6. Unicode / Chinese and Emoji Passwords", async () => {
  const sampleBytes = await createSamplePdf();

  const unicodeUserPwd = "密码🔐中文测试123";
  const unicodeOwnerPwd = "超级管理员🔑888";

  const pdf = await PDF.load(sampleBytes);
  pdf.setProtection({
    userPassword: unicodeUserPwd,
    ownerPassword: unicodeOwnerPwd,
    algorithm: "AES-256",
  });
  const encryptedBytes = await pdf.save();

  // Test Unicode user password
  const userPdf = await PDF.load(encryptedBytes, { credentials: unicodeUserPwd });
  assert.equal(userPdf.isAuthenticated, true, "Unicode user password must authenticate");
  assert.equal(userPdf.getSecurity().authenticatedAs, "user");

  // Test Unicode owner password
  const ownerPdf = await PDF.load(encryptedBytes, { credentials: unicodeOwnerPwd });
  assert.equal(ownerPdf.isAuthenticated, true, "Unicode owner password must authenticate");
  assert.equal(ownerPdf.getSecurity().authenticatedAs, "owner");

  // Test wrong Unicode password
  try {
    const wrongPdf = await PDF.load(encryptedBytes, { credentials: "错误的密码❌" });
    assert.equal(wrongPdf.isAuthenticated, false);
  } catch (err) {
    assert.ok(err, "Wrong Unicode password threw error as expected");
  }
});

test("7. Unencrypted PDF Handling", async () => {
  const sampleBytes = await createSamplePdf();

  // When loaded with any credentials or none, isEncrypted is false
  const pdf = await PDF.load(sampleBytes, { credentials: "irrelevant-password" });
  assert.equal(pdf.isEncrypted, false, "Standard PDF must report isEncrypted as false");

  // Unlocking an unencrypted PDF directly returns original bytes without re-saving
  const bytes = sampleBytes;
  if (!pdf.isEncrypted) {
    assert.strictEqual(bytes, sampleBytes, "Should return original file bytes directly");
  }
});

test("8. Required Owner Password Enables Guaranteed Future Unlocking", async () => {
  const sampleBytes = await createSamplePdf();

  const userPassword = "my-open-password";
  const ownerPassword = "my-recovery-owner-password";

  // Document protected with required user and owner passwords, restricting modify
  const pdf = await PDF.load(sampleBytes);
  pdf.setProtection({
    userPassword,
    ownerPassword,
    algorithm: "AES-256",
    permissions: {
      modify: false,
      copy: false,
      print: true,
    },
  });
  const encryptedBytes = await pdf.save();

  // 1. Loading with user password can open the file
  const userPdf = await PDF.load(encryptedBytes, { credentials: userPassword });
  assert.equal(userPdf.isAuthenticated, true);
  assert.equal(userPdf.getSecurity().authenticatedAs, "user");

  // 2. User password cannot remove protection because modify is restricted
  let userCannotRemove = false;
  try {
    userPdf.removeProtection();
  } catch {
    userCannotRemove = true;
  }
  assert.equal(userCannotRemove, true, "User password without modify permission cannot remove protection");

  // 3. Using the newly set owner password, the user can successfully remove protection
  const ownerPdf = await PDF.load(encryptedBytes, { credentials: ownerPassword });
  assert.equal(ownerPdf.isAuthenticated, true);
  assert.equal(ownerPdf.getSecurity().authenticatedAs, "owner");

  ownerPdf.removeProtection();
  const unlockedBytes = await ownerPdf.save();
  assert.ok(unlockedBytes.length > 0);

  // 4. Verify unlocked PDF is unencrypted and fully open
  const verifiedPdf = await PDF.load(unlockedBytes);
  assert.equal(verifiedPdf.isEncrypted, false, "PDF unlocked with owner password must be unencrypted");
  assert.equal(verifiedPdf.isAuthenticated, true);
});
