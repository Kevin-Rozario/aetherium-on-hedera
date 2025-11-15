import { PrivateKey } from "@hashgraph/sdk";
import { HederaTokenService } from "./HederaTokenService.js";

/**
 * Helper function to format token amounts based on their specified decimals.
 * @param {number} amount The raw amount in the smallest unit.
 * @param {number} decimals The number of decimal places for the token.
 * @returns {string} The formatted token amount as a string.
 */
function formatTokenAmount(amount, decimals) {
  return (amount / Math.pow(10, decimals)).toFixed(decimals);
}

/**
 * Main function to run the Hedera Token Service demonstration.
 */
async function main() {
  let tokenService;
  try {
    tokenService = new HederaTokenService();

    // Define token properties
    const tokenName = "Aetherium";
    const tokenSymbol = "AETH";
    const tokenDecimals = 2;

    // --- Step 1: Create Accounts ---
    console.log("--- Step 1: Creating Accounts ---");
    const treasuryKey = PrivateKey.generateECDSA();
    const treasuryId = await tokenService.createAccount(
      treasuryKey.publicKey,
      20
    );
    console.log(`- Treasury account created with ID: ${treasuryId}`);

    const aliceKey = PrivateKey.generateECDSA();
    const aliceId = await tokenService.createAccount(aliceKey.publicKey, 20);
    console.log(`- Alice's account created with ID: ${aliceId}\n`);

    // --- Step 2: Create Fungible Token ---
    console.log("--- Step 2: Creating Fungible Token ---");
    const supplyKey = PrivateKey.generateECDSA();
    const initialSupply = 10000; // 100.00 tokens
    const tokenId = await tokenService.createFungibleToken(
      tokenName,
      tokenSymbol,
      tokenDecimals,
      initialSupply,
      treasuryId,
      supplyKey,
      treasuryKey
    );
    console.log(
      `- Created token '${tokenName}' (${tokenSymbol}) with ID: ${tokenId}\n`
    );

    // --- Step 3: Associate Token and Check Initial Balances ---
    console.log("--- Step 3: Associate Token and Check Initial Balances ---");
    const associationStatus = await tokenService.associateToken(
      aliceId,
      tokenId,
      aliceKey
    );
    console.log(
      `- Token association with Alice's account: ${associationStatus}`
    );

    const treasuryBalanceBefore =
      await tokenService.getAccountBalance(treasuryId);
    const aliceBalanceBefore = await tokenService.getAccountBalance(aliceId);
    console.log(
      `- Treasury balance: ${treasuryBalanceBefore.hbars.toString()} Hbar, ${formatTokenAmount(
        tokenService.getTokenBalance(treasuryBalanceBefore, tokenId),
        tokenDecimals
      )} ${tokenSymbol}`
    );
    console.log(
      `- Alice's balance: ${aliceBalanceBefore.hbars.toString()} Hbar, ${formatTokenAmount(
        tokenService.getTokenBalance(aliceBalanceBefore, tokenId),
        tokenDecimals
      )} ${tokenSymbol}\n`
    );

    // --- Step 4: Transfer Tokens ---
    console.log("--- Step 4: Transfer Tokens ---");
    const transferAmount = 500; // 5.00 tokens
    const transferStatus = await tokenService.transferToken(
      tokenId,
      treasuryId,
      aliceId,
      transferAmount,
      treasuryKey
    );
    console.log(
      `- Transferred ${formatTokenAmount(
        transferAmount,
        tokenDecimals
      )} ${tokenSymbol} to Alice: ${transferStatus}\n`
    );

    // --- Step 5: Mint and Distribute New Tokens ---
    console.log("--- Step 5: Mint and Distribute New Tokens ---");
    // Create Bob's account
    const bobKey = PrivateKey.generateECDSA();
    const bobId = await tokenService.createAccount(bobKey.publicKey, 10);
    console.log(`- Created Bob's account with ID: ${bobId}`);

    // Associate token with Bob's account
    const bobAssociationStatus = await tokenService.associateToken(
      bobId,
      tokenId,
      bobKey
    );
    console.log(
      `- Token association with Bob's account: ${bobAssociationStatus}`
    );

    // Mint new tokens
    const mintAmount = 2000; // 20.00 tokens
    const mintStatus = await tokenService.mintFungibleToken(
      tokenId,
      mintAmount,
      supplyKey
    );
    console.log(
      `- Minted ${formatTokenAmount(
        mintAmount,
        tokenDecimals
      )} new ${tokenSymbol}: ${mintStatus}`
    );

    // Distribute tokens to Alice and Bob
    const distributionAmount = 500; // 5.00 tokens each
    const transfers = [
      { accountId: aliceId, amount: distributionAmount },
      { accountId: bobId, amount: distributionAmount },
    ];
    const distributionStatus = await tokenService.distributeTokens(
      tokenId,
      treasuryId,
      transfers,
      treasuryKey
    );
    console.log(
      `- Distributed ${formatTokenAmount(
        distributionAmount,
        tokenDecimals
      )} ${tokenSymbol} to Alice and Bob: ${distributionStatus}\n`
    );

    // --- Step 6: Final Balances ---
    console.log("--- Step 6: Final Balances ---");
    const finalTreasuryBalance =
      await tokenService.getAccountBalance(treasuryId);
    const finalAliceBalance = await tokenService.getAccountBalance(aliceId);
    const finalBobBalance = await tokenService.getAccountBalance(bobId);

    console.log(
      `- Treasury balance: ${finalTreasuryBalance.hbars.toString()} Hbar, ${formatTokenAmount(
        tokenService.getTokenBalance(finalTreasuryBalance, tokenId),
        tokenDecimals
      )} ${tokenSymbol}`
    );
    console.log(
      `- Alice's balance: ${finalAliceBalance.hbars.toString()} Hbar, ${formatTokenAmount(
        tokenService.getTokenBalance(finalAliceBalance, tokenId),
        tokenDecimals
      )} ${tokenSymbol}`
    );
    console.log(
      `- Bob's balance: ${finalBobBalance.hbars.toString()} Hbar, ${formatTokenAmount(
        tokenService.getTokenBalance(finalBobBalance, tokenId),
        tokenDecimals
      )} ${tokenSymbol}`
    );
  } catch (err) {
    console.error("\nAn error occurred:", err);
    process.exitCode = 1;
  } finally {
    if (tokenService) {
      tokenService.closeClient();
    }
  }
}

main();
