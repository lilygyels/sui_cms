Sui Certificate Management System
A full-stack decentralized application (dApp) for creating, managing, and verifying secure, on-chain credentials on the Sui blockchain. This project provides a complete solution to the problems of traditional certificates, such as forgery and difficult verification, by leveraging the power of Sui's object model.

Core Features
✅ On-Chain Issuance: Create immutable Certificate objects with detailed information like title, description, and issue date.
✅ True Ownership: Each certificate is a unique Sui Object transferred directly to the recipient's wallet, giving them full control and ownership.
✅ Secure Revocation: The smart contract enforces a security rule that only the original issuer can revoke a certificate, preventing unauthorized modifications.
✅ Public Verifier: A dedicated UI component allows anyone to instantly verify the authenticity and status (Valid/Revoked) of any certificate using its Object ID.
✅ Modern UI/UX: A clean, responsive, two-column layout built with React, featuring non-blocking "toast" notifications for a smooth user experience.

Tech Stack
Backend (Smart Contract)
Sui Move: The smart contract is written in Move, ensuring type safety and security for all on-chain assets.
Sui CLI: Used for deploying and managing the smart contract on the Sui network.
Owned Objects: The core architectural pattern, ensuring each certificate is a distinct, ownable asset.
Frontend (dApp)
React & Vite: A fast, modern framework for building the user interface.
TypeScript: For robust, type-safe frontend code.
@mysten/dapp-kit: The official Sui library for wallet connections, queries, and transaction signing.
react-hot-toast: For sleek, modern pop-up notifications that replace traditional browser alerts.

Project Structure
sui-final-cms/
├── contract/
│   ├── sources/
│   │   └── certificate_cms.move   # The main smart contract file
│   └── Move.toml                  # Project configuration
│
└── frontend/
    ├── src/
    │   ├── components/            # (Optional structure)
    │   ├── App.tsx                # Main app layout
    │   ├── CertificateManager.tsx # Component for issuing/managing certs
    │   └── Verifier.tsx           # Public verification component
    └── package.json

Getting Started
Follow these instructions to get a local copy of the project up and running.

Prerequisites
Node.js (v18 or higher)
Sui CLI: Official Sui Installation Guide
Sui-compatible Wallet: A browser extension like Sui Wallet or Suiet Wallet, configured for Devnet.

Installation & Setup

Clone the repository:
git clone <your-repo-url>
cd sui-final-cms

Deploy the Smart Contract:
Navigate to the contract directory:
cd contract

Make sure your Sui wallet is active and has Devnet gas. Request gas if needed:
sui client gas

Publish the contract to the Sui Devnet:
sui client publish --gas-budget 200000000

🚨 CRITICAL: After publishing, look in the Transaction Effects -> Created Objects section of the output. Copy the new Package ID.

Setup the Frontend:
Navigate to the frontend directory:
cd ../frontend

Install all necessary dependencies:
npm install

🚨 CRITICAL: Open src/CertificateManager.tsx in your code editor. Find the PACKAGE_ID constant and paste the Package ID you copied from the previous step.

Run the development server:
npm run dev

Open your browser and navigate to the local URL provided by Vite (e.g., http://localhost:5174). Your dApp is now running!

How It Works
The application demonstrates the full lifecycle of a verifiable credential:
Issuance: An issuer connects their wallet, fills in the certificate details (recipient address, title, etc.), and submits a transaction. The smart contract mints a new Certificate object and transfers it to the recipient.
Ownership: The recipient connects their wallet to the dApp. The app queries the Sui network for all Certificate objects owned by that address and displays them in the "My Certificates" list.
Verification: Anyone can take a certificate's Object ID, paste it into the Public Verifier, and instantly see its current status and details pulled directly from the blockchain.
Revocation: If the issuer decides to invalidate a certificate, they can select it and submit a revoke transaction. The smart contract verifies that the transaction signer is the original issued_by address before flipping the is_revoked flag to true. This change is permanent and publicly visible through the verifier.

Future Improvements
Issuer Dashboard: A dedicated view for issuers to see a complete history of all certificates they have issued.
Batch Issuance: Allow an issuer to mint multiple certificates to a list of recipients in a single transaction.
Enhanced Metadata: Add more fields to the Certificate struct, such as skills_achieved, expiry_date, or a link to a PDF/image via IPFS.

License
This project is licensed under the MIT License. See the LICENSE file for details.
