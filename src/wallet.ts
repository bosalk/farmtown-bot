import { Keypair } from "@solana/web3.js"
import bs58 from "bs58"
import nacl from "tweetnacl"

export type Wallet = {
	label: string
	publicKey: string
	keypair: Keypair
	/** Tanda-tangani pesan login (ed25519). Return signature base58. */
	signMessage: (msg: string) => string
}

export function loadWallet(secretBase58: string, index: number): Wallet {
	const secret = bs58.decode(secretBase58)
	const keypair = Keypair.fromSecretKey(secret)
	const publicKey = keypair.publicKey.toBase58()
	return {
		label: `w${index + 1}:${publicKey.slice(0, 4)}…${publicKey.slice(-4)}`,
		publicKey,
		keypair,
		signMessage: (msg: string) => {
			const sig = nacl.sign.detached(new TextEncoder().encode(msg), keypair.secretKey)
			return bs58.encode(sig)
		},
	}
}
