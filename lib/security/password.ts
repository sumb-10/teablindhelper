const encoder = new TextEncoder();

function toBase64(bytes: ArrayBuffer) {
  return btoa(String.fromCharCode(...new Uint8Array(bytes)));
}

function fromBase64(value: string) {
  return Uint8Array.from(atob(value), (char) => char.charCodeAt(0));
}

export async function hashPassword(password: string, salt = crypto.randomUUID()) {
  const key = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: encoder.encode(salt),
      iterations: 120000,
      hash: "SHA-256",
    },
    key,
    256,
  );
  return `pbkdf2_sha256$120000$${salt}$${toBase64(bits)}`;
}

export async function verifyPassword(password: string, storedHash: string) {
  const [scheme, iterationsText, salt, expected] = storedHash.split("$");
  if (scheme !== "pbkdf2_sha256" || !iterationsText || !salt || !expected) return false;

  const key = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveBits"]);
  const actual = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: encoder.encode(salt),
      iterations: Number(iterationsText),
      hash: "SHA-256",
    },
    key,
    256,
  );

  const actualBytes = new Uint8Array(actual);
  const expectedBytes = fromBase64(expected);
  if (actualBytes.length !== expectedBytes.length) return false;

  let diff = 0;
  for (let index = 0; index < actualBytes.length; index += 1) {
    diff |= actualBytes[index] ^ expectedBytes[index];
  }
  return diff === 0;
}

