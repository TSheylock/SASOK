import { sha256Hex } from "./crypto";
import type { ChainBlock, Snapshot } from "./types";

const DIFFICULTY_PREFIX = "0";

export function canonicalSnapshot(snapshot: Snapshot): string {
  return JSON.stringify({
    id: snapshot.id,
    timestamp: snapshot.timestamp,
    emotions: snapshot.emotions,
    dominant: snapshot.dominant,
    resonance: Number(snapshot.resonance.toFixed(6)),
    vectorId: snapshot.vectorId,
  });
}

export async function hashSnapshot(snapshot: Snapshot): Promise<string> {
  return sha256Hex(canonicalSnapshot(snapshot));
}

export function blockPayload(block: Omit<ChainBlock, "hash">): string {
  return [
    block.index,
    block.timestamp,
    block.prevHash,
    block.nonce,
    block.sessionId,
    block.snapshotHash,
    block.resonance.toFixed(6),
    block.qEmotionalId,
    block.signature,
  ].join("|");
}

export async function hashBlock(block: Omit<ChainBlock, "hash">): Promise<string> {
  return sha256Hex(blockPayload(block));
}

export async function createGenesis(address: string): Promise<ChainBlock> {
  const draft: Omit<ChainBlock, "hash"> = {
    index: 0,
    timestamp: Date.now(),
    prevHash: "0".repeat(64),
    nonce: 0,
    sessionId: "genesis",
    snapshotHash: await sha256Hex(`genesis:${address}`),
    resonance: 0,
    qEmotionalId: `qEID-GENESIS-${address.slice(2, 8)}`,
    signature: "genesis",
  };
  return { ...draft, hash: await hashBlock(draft) };
}

export async function mineBlock(
  prev: ChainBlock,
  snapshot: Snapshot,
  signature: string,
  qEmotionalId: string,
): Promise<ChainBlock> {
  const snapshotHash = await hashSnapshot(snapshot);
  let nonce = 0;
  while (nonce < 250000) {
    const draft: Omit<ChainBlock, "hash"> = {
      index: prev.index + 1,
      timestamp: Date.now(),
      prevHash: prev.hash,
      nonce,
      sessionId: snapshot.id,
      snapshotHash,
      resonance: snapshot.resonance,
      qEmotionalId,
      signature,
    };
    const hash = await hashBlock(draft);
    if (hash.startsWith(DIFFICULTY_PREFIX)) {
      return { ...draft, hash };
    }
    nonce += 1;
  }
  throw new Error("Proof-of-Emotion mining exceeded nonce budget");
}

export async function verifyChain(chain: ChainBlock[]): Promise<boolean> {
  if (chain.length === 0) return false;
  for (let i = 0; i < chain.length; i += 1) {
    const block = chain[i];
    const { hash, ...rest } = block;
    const expected = await hashBlock(rest);
    if (expected !== hash) return false;
    if (i === 0) {
      if (block.prevHash !== "0".repeat(64)) return false;
    } else if (block.prevHash !== chain[i - 1].hash || block.index !== chain[i - 1].index + 1) {
      return false;
    }
    if (i > 0 && !hash.startsWith(DIFFICULTY_PREFIX)) return false;
  }
  return true;
}
