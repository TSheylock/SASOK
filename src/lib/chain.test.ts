import { describe, expect, it } from "vitest";
import { createGenesis, mineBlock, verifyChain } from "./chain";
import { createWallet, signPayload, verifyPayload } from "./wallet";
import { EMPTY_VECTOR, type Snapshot } from "./types";

function sampleSnapshot(): Snapshot {
  return {
    id: "ses-test",
    timestamp: 1,
    sourceText: "рад",
    emotions: { ...EMPTY_VECTOR, joy: 90 },
    dominant: "joy",
    intensity: 0.9,
    coherence: 0.8,
    authenticity: 0.7,
    entropy: 2.1,
    resonance: 0.74,
    channels: { text: true, sliders: false, camera: false, microphone: false },
    vectorId: "EVec-test",
  };
}

describe("wallet", () => {
  it("signs and verifies a payload", async () => {
    const wallet = await createWallet();
    const signature = await signPayload(wallet, "sasok");
    expect(await verifyPayload(wallet, "sasok", signature)).toBe(true);
    expect(await verifyPayload(wallet, "other", signature)).toBe(false);
  });
});

describe("chain", () => {
  it("mines a verifiable block and detects tampering", async () => {
    const wallet = await createWallet();
    const genesis = await createGenesis(wallet.address);
    const snapshot = sampleSnapshot();
    const signature = await signPayload(wallet, JSON.stringify(snapshot));
    const block = await mineBlock(genesis, snapshot, signature, "qEID-JOY-test");
    const chain = [genesis, block];
    expect(await verifyChain(chain)).toBe(true);

    const tampered = [{ ...genesis, hash: "ff".repeat(32) }, block];
    expect(await verifyChain(tampered)).toBe(false);
  });
});
