import { bytesToHex, sha256Hex } from "./crypto";
import type { WalletState } from "./types";

async function addressFromPublicKey(jwk: JsonWebKey): Promise<string> {
  const material = `${jwk.x ?? ""}.${jwk.y ?? ""}`;
  const hash = await sha256Hex(material);
  return `0x${hash.slice(0, 40)}`;
}

export async function createWallet(): Promise<WalletState> {
  const keyPair = await crypto.subtle.generateKey(
    { name: "ECDSA", namedCurve: "P-256" },
    true,
    ["sign", "verify"],
  );
  const publicKeyJwk = await crypto.subtle.exportKey("jwk", keyPair.publicKey);
  const privateKeyJwk = await crypto.subtle.exportKey("jwk", keyPair.privateKey);
  return {
    address: await addressFromPublicKey(publicKeyJwk),
    publicKeyJwk,
    privateKeyJwk,
    createdAt: Date.now(),
  };
}

export async function signPayload(wallet: WalletState, payload: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "jwk",
    wallet.privateKeyJwk,
    { name: "ECDSA", namedCurve: "P-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign(
    { name: "ECDSA", hash: "SHA-256" },
    key,
    new TextEncoder().encode(payload),
  );
  return bytesToHex(signature);
}

export async function verifyPayload(
  wallet: Pick<WalletState, "publicKeyJwk">,
  payload: string,
  signatureHex: string,
): Promise<boolean> {
  const key = await crypto.subtle.importKey(
    "jwk",
    wallet.publicKeyJwk,
    { name: "ECDSA", namedCurve: "P-256" },
    false,
    ["verify"],
  );
  const bytes = new Uint8Array(signatureHex.length / 2);
  for (let i = 0; i < bytes.length; i += 1) {
    bytes[i] = Number.parseInt(signatureHex.slice(i * 2, i * 2 + 2), 16);
  }
  return crypto.subtle.verify(
    { name: "ECDSA", hash: "SHA-256" },
    key,
    bytes,
    new TextEncoder().encode(payload),
  );
}
