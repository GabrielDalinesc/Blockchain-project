require('dotenv').config();
const { ethers } = require('ethers');
const { SuiClient } = require('@mysten/sui/client');
const { Ed25519Keypair } = require('@mysten/sui/keypairs/ed25519');
const { Transaction } = require('@mysten/sui/transactions');
const { decodeSuiPrivateKey } = require('@mysten/sui/cryptography');

const ETH_ABI = [
    "event Transfer(address indexed from, address indexed to, uint256 value)",
    "function mint(address to, uint256 amount) public",
    "function burn(uint256 amount) public"
];

const ethProvider = new ethers.JsonRpcProvider(process.env.ETH_RPC_URL);
const ethContract = new ethers.Contract(process.env.ETH_TOKEN_ADDRESS, ETH_ABI, ethProvider);

const { secretKey } = decodeSuiPrivateKey(process.env.SUI_PRIVATE_KEY);
const suiClient = new SuiClient({ url: process.env.SUI_RPC_URL });
const suiKeypair = Ed25519Keypair.fromSecretKey(secretKey);

console.log("🌉 Bridge is starting...");
console.log("Listening for ETH events on contract:", process.env.ETH_TOKEN_ADDRESS);
console.log("Bridge Wallet Address (Sui):", suiKeypair.toSuiAddress());

async function bridgeToSui(amount) {
    console.log(`\n🔥 Detected Burn on ETH! Amount: ${amount}`);
    
    const recipientSuiAddress = suiKeypair.toSuiAddress(); 
    console.log(`➡️ Minting ${amount} IBT to Sui address: ${recipientSuiAddress}`);

    try {
        const tx = new Transaction();
        tx.moveCall({
            target: `${process.env.SUI_PACKAGE_ID}::ibt::mint`,
            arguments: [
                tx.object(process.env.SUI_TREASURY_CAP_ID),
                tx.pure.u64(amount),
                tx.pure.address(recipientSuiAddress)
            ]
        });

        const result = await suiClient.signAndExecuteTransaction({
            signer: suiKeypair,
            transaction: tx,
            requestType: 'WaitForLocalExecution',
            options: { showEffects: true }
        });

        console.log("✅ Minted on Sui! Status:", result.effects.status.status);
    } catch (e) {
        console.error("❌ Sui Mint Failed:", e);
    }
}

ethContract.on("Transfer", (from, to, value) => {
    if (to === "0x0000000000000000000000000000000000000000") {
        bridgeToSui(value.toString());
    }
});