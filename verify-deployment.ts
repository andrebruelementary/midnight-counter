// verify-deployment.ts
// Verify that the contract is properly deployed and indexed

import { indexerPublicDataProvider } from "@midnight-ntwrk/midnight-js-indexer-public-data-provider";
import * as fs from "fs";

const TESTNET_CONFIG = {
  indexer: "https://indexer.testnet-02.midnight.network/api/v1/graphql",
  indexerWS: "wss://indexer.testnet-02.midnight.network/api/v1/graphql/ws"
};

async function verifyDeployment() {
  console.log("🔍 Verifying Contract Deployment");
  console.log("=".repeat(70));

  // Read deployment info
  if (!fs.existsSync("deployment.json")) {
    console.error("❌ deployment.json not found! Deploy first.");
    process.exit(1);
  }

  const deployment = JSON.parse(fs.readFileSync("deployment.json", "utf-8"));
  const contractAddress = deployment.contractAddress;

  console.log(`📍 Contract Address: ${contractAddress}`);
  console.log(`📅 Deployed At: ${deployment.deployedAt}`);
  console.log();

  // Create public data provider
  const publicDataProvider = indexerPublicDataProvider(
    TESTNET_CONFIG.indexer,
    TESTNET_CONFIG.indexerWS
  );

  console.log("⏳ Checking deployment state...");
  const deployState = await publicDataProvider.queryDeployContractState(contractAddress);
  
  if (deployState === null) {
    console.log("❌ Deploy State: NOT FOUND");
    console.log("\n⚠️  Contract deployment not indexed yet.");
    console.log("This could mean:");
    console.log("  1. Indexer is still processing the deployment transaction");
    console.log("  2. Deployment transaction didn't complete successfully");
    console.log("\n💡 Wait a few minutes and run this script again:");
    console.log("   npx tsx verify-deployment.ts");
    process.exit(1);
  } else {
    console.log("✅ Deploy State: FOUND");
  }

  console.log("⏳ Checking current state...");
  const currentState = await publicDataProvider.queryContractState(contractAddress);
  
  if (currentState === null) {
    console.log("❌ Current State: NOT FOUND");
    console.log("\n⚠️  Contract state not available yet.");
    process.exit(1);
  } else {
    console.log("✅ Current State: FOUND");
  }

  console.log();
  console.log("=".repeat(70));
  console.log("🎉 SUCCESS! Contract is deployed and indexed!");
  console.log("=".repeat(70));
  console.log();
  console.log("📋 Next Steps:");
  console.log("  1. Start your dApp: npm run dev");
  console.log("  2. Open Lace extension and create/import wallet");
  console.log("  3. Enable Midnight Network in Lace settings");
  console.log("  4. Connect Lace to your dApp");
  console.log("  5. Mint tokens!");
  console.log();

  process.exit(0);
}

verifyDeployment().catch((error) => {
  console.error("❌ Verification failed:", error);
  process.exit(1);
});