import "dotenv/config";
import {
  Client,
  Hbar,
  PrivateKey,
  AccountCreateTransaction,
  AccountBalanceQuery,
  TokenCreateTransaction,
  TokenAssociateTransaction,
  TransferTransaction,
  TokenType,
  TokenSupplyType,
  TokenMintTransaction,
} from "@hashgraph/sdk";

/**
 * Service class for interacting with the Hedera Token Service.
 * Encapsulates all logic for creating accounts, tokens, and performing
 * token-related operations like associating, minting, and transferring.
 */
export class HederaTokenService {
  /**
   * Initializes the Hedera client using credentials from environment variables.
   * Throws an error if required environment variables are not set.
   */
  constructor() {
    this.operatorId = process.env.HEDERA_OPERATOR_ID;
    this.operatorKey = process.env.HEDERA_OPERATOR_KEY;

    if (!this.operatorId || !this.operatorKey) {
      throw new Error(
        "HEDERA_OPERATOR_ID and HEDERA_OPERATOR_KEY must be set in the .env file"
      );
    }

    const operatorPrivateKey = PrivateKey.fromStringECDSA(this.operatorKey);

    this.client = Client.forTestnet().setOperator(
      this.operatorId,
      operatorPrivateKey
    );
  }

  /**
   * A private helper function to execute transactions, handle signing,
   * and verify receipt status.
   * @param {import("@hashgraph/sdk").Transaction} transaction The transaction to execute.
   * @param {PrivateKey[]} signers An array of private keys to sign the transaction with, in addition to the operator.
   * @returns {Promise<import("@hashgraph/sdk").TransactionReceipt>} The receipt of the successful transaction.
   * @private
   */
  async _executeTransaction(transaction, signers = []) {
    try {
      transaction.freezeWith(this.client);

      for (const signer of signers) {
        await transaction.sign(signer);
      }

      const txResponse = await transaction.execute(this.client);
      const receipt = await txResponse.getReceipt(this.client);

      if (receipt.status.toString() !== "SUCCESS") {
        throw new Error(
          `Transaction failed with status: ${receipt.status.toString()}`
        );
      }

      return receipt;
    } catch (err) {
      console.error("Error executing transaction:", err);
      throw err;
    }
  }

  /**
   * Creates a new account on the Hedera network.
   * @param {import("@hashgraph/sdk").PublicKey} publicKey The public key for the new account.
   * @param {number} initialBalanceInHbar The initial balance in Hbar.
   * @returns {Promise<import("@hashgraph/sdk").AccountId>} The ID of the newly created account.
   */
  async createAccount(publicKey, initialBalanceInHbar) {
    const transaction = new AccountCreateTransaction()
      .setKey(publicKey)
      .setInitialBalance(new Hbar(initialBalanceInHbar));

    const receipt = await this._executeTransaction(transaction);
    return receipt.accountId;
  }

  /**
   * Creates a new fungible token.
   * @param {string} tokenName The name of the token.
   * @param {string} tokenSymbol The symbol of the token.
   * @param {number} decimals The number of decimal places for the token.
   * @param {number} initialSupply The initial supply in the smallest unit.
   * @param {import("@hashgraph/sdk").AccountId} treasuryId The account ID of the treasury.
   * @param {import("@hashgraph/sdk").PrivateKey} supplyKey The key to control minting/burning.
   * @param {import("@hashgraph/sdk").PrivateKey} treasuryKey The key of the treasury account.
   * @returns {Promise<import("@hashgraph/sdk").TokenId>} The ID of the newly created token.
   */
  async createFungibleToken(
    tokenName,
    tokenSymbol,
    decimals,
    initialSupply,
    treasuryId,
    supplyKey,
    treasuryKey
  ) {
    const transaction = new TokenCreateTransaction()
      .setTokenName(tokenName)
      .setTokenSymbol(tokenSymbol)
      .setTokenType(TokenType.FungibleCommon)
      .setDecimals(decimals)
      .setInitialSupply(initialSupply)
      .setTreasuryAccountId(treasuryId)
      .setSupplyType(TokenSupplyType.Infinite)
      .setSupplyKey(supplyKey.publicKey);

    // The treasury key must sign to authorize the token creation
    const receipt = await this._executeTransaction(transaction, [treasuryKey]);
    return receipt.tokenId;
  }

  /**
   * Associates a token with an account.
   * @param {import("@hashgraph/sdk").AccountId} accountId The account to associate the token with.
   * @param {import("@hashgraph/sdk").TokenId} tokenId The token to associate.
   * @param {import("@hashgraph/sdk").PrivateKey} accountKey The key of the account.
   * @returns {Promise<import("@hashgraph/sdk").Status>} The status of the transaction.
   */
  async associateToken(accountId, tokenId, accountKey) {
    const transaction = new TokenAssociateTransaction()
      .setAccountId(accountId)
      .setTokenIds([tokenId]);

    const receipt = await this._executeTransaction(transaction, [accountKey]);
    return receipt.status;
  }

  /**
   * Gets the balance of an account.
   * @param {import("@hashgraph/sdk").AccountId} accountId The account to query.
   * @returns {Promise<import("@hashgraph/sdk").AccountBalance>} The account balance information.
   */
  async getAccountBalance(accountId) {
    try {
      return await new AccountBalanceQuery()
        .setAccountId(accountId)
        .execute(this.client);
    } catch (err) {
      console.error("Error getting account balance:", err);
      throw err;
    }
  }

  /**
   * A helper to extract a token balance from an AccountBalance object.
   * @param {import("@hashgraph/sdk").AccountBalance} accountBalance The account balance object.
   * @param {import("@hashgraph/sdk").TokenId} tokenId The token ID to look for.
   * @returns {number} The balance of the specified token.
   */
  getTokenBalance(accountBalance, tokenId) {
    return (
      accountBalance.tokens.get(tokenId) ??
      accountBalance.tokens.get(tokenId.toString()) ??
      0
    );
  }

  /**
   * Transfers a token from one account to another.
   * @param {import("@hashgraph/sdk").TokenId} tokenId The token to transfer.
   * @param {import("@hashgraph/sdk").AccountId} senderId The sender's account ID.
   * @param {import("@hashgraph/sdk").AccountId} receiverId The receiver's account ID.
   * @param {number} amount The amount to transfer in the smallest unit.
   * @param {import("@hashgraph/sdk").PrivateKey} senderKey The sender's private key.
   * @returns {Promise<import("@hashgraph/sdk").Status>} The status of the transaction.
   */
  async transferToken(tokenId, senderId, receiverId, amount, senderKey) {
    const transaction = new TransferTransaction()
      .addTokenTransfer(tokenId, senderId, -amount)
      .addTokenTransfer(tokenId, receiverId, amount);

    const receipt = await this._executeTransaction(transaction, [senderKey]);
    return receipt.status;
  }

  /**
   * Distributes tokens from a sender to multiple receivers in a single transaction.
   * @param {import("@hashgraph/sdk").TokenId} tokenId The token to distribute.
   * @param {import("@hashgraph/sdk").AccountId} senderId The sender's account ID.
   * @param {{accountId: import("@hashgraph/sdk").AccountId, amount: number}[]} transfers An array of transfer objects.
   * @param {import("@hashgraph/sdk").PrivateKey} senderKey The sender's private key.
   * @returns {Promise<import("@hashgraph/sdk").Status>} The status of the transaction.
   */
  async distributeTokens(tokenId, senderId, transfers, senderKey) {
    const transaction = new TransferTransaction();
    let totalAmount = 0;

    for (const transfer of transfers) {
      transaction.addTokenTransfer(
        tokenId,
        transfer.accountId,
        transfer.amount
      );
      totalAmount += transfer.amount;
    }

    transaction.addTokenTransfer(tokenId, senderId, -totalAmount);

    const receipt = await this._executeTransaction(transaction, [senderKey]);
    return receipt.status;
  }

  /**
   * Mints new fungible tokens.
   * @param {import("@hashgraph/sdk").TokenId} tokenId The token to mint.
   * @param {number} amount The amount to mint in the smallest unit.
   * @param {import("@hashgraph/sdk").PrivateKey} supplyKey The supply key for the token.
   * @returns {Promise<import("@hashgraph/sdk").Status>} The status of the transaction.
   */
  async mintFungibleToken(tokenId, amount, supplyKey) {
    const transaction = new TokenMintTransaction()
      .setTokenId(tokenId)
      .setAmount(amount);

    const receipt = await this._executeTransaction(transaction, [supplyKey]);
    return receipt.status;
  }

  /**
   * Closes the client connection.
   */
  closeClient() {
    this.client.close();
  }
}
