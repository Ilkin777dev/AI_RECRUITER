import { createSolanaRpc, address } from "@solana/kit";

const rpc = createSolanaRpc(import.meta.env.VITE_SOLANA_RPC_URL);

export async function getWalletData() {
  const walletAddress = import.meta.env.VITE_SOLANA_TEST_WALLET;

  if (!walletAddress) {
    throw new Error("VITE_SOLANA_TEST_WALLET is missing");
  }

  const wallet = address(walletAddress);

  const balance = await rpc.getBalance(wallet).send();

  const slot = await rpc.getSlot().send();

  const balanceLamports = balance.value;

  return {
    walletAddress,

    // Convert BigInt → string
    balanceLamports: balanceLamports.toString(),

    // Convert BigInt → Number
    balanceSol: Number(balanceLamports) / 1_000_000_000,

    // Convert BigInt → Number
    slot: Number(slot),
  };
}
