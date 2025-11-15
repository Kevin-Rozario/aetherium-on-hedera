# 🔥 Hedera Fungible Token Service Demo

A comprehensive command-line application demonstrating the creation, management, and distribution of fungible tokens on the Hedera Testnet using the Hedera SDK for JavaScript.

---

## ✨ About The Project

This project provides a clear, object-oriented example of how to interact with the Hedera Token Service. It showcases a complete lifecycle for a fungible token, from creating accounts and the token itself, to minting new supply and distributing it to multiple users in a single, efficient transaction.

The code is well-commented and structured to serve as a learning resource for developers looking to get started with Hedera.

### Key Technologies
*   [Node.js](https://nodejs.org/)
*   [Hedera SDK for JavaScript](https://github.com/hashgraph/hedera-sdk-js)
*   [dotenv](https://www.npmjs.com/package/dotenv) for environment management

---

## 🚀 Features

*   **Dynamic Account Creation**: Programmatically creates separate accounts for a treasury and multiple users (Alice and Bob).
*   **Fungible Token Creation**: Creates a custom fungible token with a name, symbol, and a defined supply key.
*   **Token Association**: Associates the newly created token with user accounts.
*   **Atomic Transfers**: Transfers tokens from the treasury to a user.
*   **Token Minting**: Increases the total supply of the token using the supply key.
*   **Efficient Distribution**: Distributes newly minted tokens to multiple users in a **single transaction** to save on network fees.

---

## 🏁 Getting Started

Follow these steps to get the project running on your local machine.

### Prerequisites

*   **Node.js**: Make sure you have Node.js installed (v18 or higher recommended). You can download it [here](https://nodejs.org/).
*   **Hedera Testnet Account**: You will need credentials from a free Hedera Testnet account.
    *   Go to the [Hedera Developer Portal](https://portal.hedera.com/) to sign up or log in.
    *   From your dashboard, copy your **Testnet Account ID** and **Private Key**.

### Installation & Configuration

1.  **Clone the repository:**
    ```bash
    git clone https://github.com/your-username/hedera-token-service.git
    cd hedera-token-service
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Set up your environment variables:**
    *   Create a new file named `.env` in the root of the project.
    *   Add your Hedera Testnet credentials to this file as shown below:
        ```env
        # Replace with your actual Hedera Testnet Account ID and Private Key
        HEDERA_OPERATOR_ID=0.0.xxxxxx
        HEDERA_OPERATOR_KEY=302e020100300506032b657004220420...
        ```
> **Note:** The values above are placeholders. You must replace them with your actual credentials from the Hedera Portal.

---

## 🏃‍♀️ Running the Application

To run the demo, execute the following command in your terminal:

```bash
node src/index.js
```

You will see a step-by-step output in your console detailing every action, from account creation to the final balance checks.

<details>
<summary>Click to see an example of the output</summary>

```
--- Step 1: Creating Accounts ---
- Treasury account created with ID: 0.0.7266985
- Alice's account created with ID: 0.0.7266986

--- Step 2: Creating Fungible Token ---
- Created token 'Aetherium' (AETH) with ID: 0.0.7266987

--- Step 3: Associate Token and Check Initial Balances ---
- Token association with Alice's account: SUCCESS
- Treasury balance: 20 ℏ Hbar, 100.00 AETH
- Alice's balance: 20 ℏ Hbar, 0.00 AETH

--- Step 4: Transfer Tokens ---
- Transferred 5.00 AETH to Alice: SUCCESS

--- Step 5: Mint and Distribute New Tokens ---
- Created Bob's account with ID: 0.0.7266988
- Token association with Bob's account: SUCCESS
- Minted 20.00 new AETH: SUCCESS
- Distributed 5.00 AETH to Alice and Bob: SUCCESS

--- Step 6: Final Balances ---
- Treasury balance: 20 ℏ Hbar, 105.00 AETH
- Alice's balance: 20 ℏ Hbar, 10.00 AETH
- Bob's balance: 10 ℏ Hbar, 5.00 AETH
```

</details>

---

## 📂 Code Overview

The project is structured to separate concerns and make the code easy to understand.

*   `src/index.js`: The main entry point and orchestrator of the script. It guides the demonstration step-by-step.
*   `src/HederaTokenService.js`: A robust, object-oriented service class that encapsulates all interactions with the Hedera SDK. It handles the low-level details of creating and signing transactions.
*   `.env`: Stores your secret credentials, keeping them separate from the source code.

---

## 🤝 Contributing

Contributions are welcome! If you have suggestions for improvements, please feel free to fork the repo and create a pull request, or open an issue with the tag "enhancement".

1.  Fork the Project
2.  Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3.  Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4.  Push to the Branch (`git push origin feature/AmazingFeature`)
5.  Open a Pull Request

---

## 📜 License

Distributed under the MIT License. See `LICENSE` for more information.
