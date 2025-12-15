// detailed-check.ts
// Detailed check of deployment status with troubleshooting

import { indexerPublicDataProvider } from "@midnight-ntwrk/midnight-js-indexer-public-data-provider";
import * as fs from "fs";

const TESTNET_CONFIG = {
  indexer: "https://indexer.testnet-02.midnight.network/api/v1/graphql",
  indexerWS: "wss://indexer.testnet-02.midnight.network/api/v1/graphql/ws"
};

async function detailedCheck() {
  console.log("🔍 Detailed Deployment Check");
  console.log("=".repeat(70));

  // Read deployment info
  const deployment = JSON.parse(fs.readFileSync("deployment.json", "utf-8"));
  const contractAddress = deployment.contractAddress;

  console.log(`📍 Contract Address: ${contractAddress}`);
  console.log(`📅 Deployed At: ${deployment.deployedAt}`);
  
  const deployedMinutesAgo = Math.floor((Date.now() - new Date(deployment.deployedAt).getTime()) / 60000);
  console.log(`⏱️  Time since deployment: ${deployedMinutesAgo} minutes ago`);
  console.log();

  // Create public data provider
  const publicDataProvider = indexerPublicDataProvider(
    TESTNET_CONFIG.indexer,
    TESTNET_CONFIG.indexerWS
  );

  // Check 1: Deploy state
  console.log("Check 1: Deploy State");
  console.log("-".repeat(70));
  const deployState = await publicDataProvider.queryDeployContractState(contractAddress);
  console.log(`Result: ${deployState === null ? '❌ NOT FOUND' : '✅ FOUND'}`);
  
  if (deployState) {
    console.log("Contract has a deployment state on-chain!");
  } else {
    console.log("No deployment state found - contract may not have deployed.");
  }
  console.log();

  // Check 2: Current state
  console.log("Check 2: Current Contract State");
  console.log("-".repeat(70));
  const currentState = await publicDataProvider.queryContractState(contractAddress);
  console.log(`Result: ${currentState === null ? '❌ NOT FOUND' : '✅ FOUND'}`);
  
  if (currentState) {
    console.log("Contract state is available!");
  } else {
    console.log("No contract state found.");
  }
  console.log();

  // Check 3: Try waiting for state
  console.log("Check 3: Wait for Contract State (10 seconds)");
  console.log("-".repeat(70));
  try {
    const waitPromise = publicDataProvider.watchForContractState(contractAddress);
    const timeoutPromise = new Promise((_, reject) => 
      setTimeout(() => reject(new Error("Timeout")), 10000)
    );
    
    await Promise.race([waitPromise, timeoutPromise]);
    console.log("✅ Contract state appeared while waiting!");
  } catch (e: any) {
    if (e.message === "Timeout") {
      console.log("❌ No state appeared within 10 seconds");
    } else {
      console.log(`❌ Error: ${e.message}`);
    }
  }
  console.log();

  // Conclusion
  console.log("=".repeat(70));
  console.log("DIAGNOSIS:");
  console.log("=".repeat(70));
  
  if (deployState === null && currentState === null) {
    console.log("❌ CONTRACT NOT DEPLOYED");
    console.log();
    console.log("Possible causes:");
    console.log("  1. Deployment transaction was created but never submitted");
    console.log("  2. Transaction submitted but failed on-chain");
    console.log("  3. Indexer hasn't processed it yet (unlikely after >5 min)");
    console.log("  4. Network/testnet issues during deployment");
    console.log();
    console.log("💡 Troubleshooting steps:");
    console.log("  1. Check deploy script output - were there any errors?");
    console.log("  2. Check wallet balance - were fees deducted?");
    console.log("  3. Try deploying again with a fresh wallet");
    console.log("  4. Check testnet status - is it operational?");
    console.log();
    console.log("To redeploy:");
    console.log("  npm run deploy");
  } else {
    console.log("✅ CONTRACT DEPLOYED SUCCESSFULLY!");
    console.log();
    console.log("You're ready to proceed with your dApp!");
  }
  console.log("=".repeat(70));

  process.exit(deployState === null && currentState === null ? 1 : 0);
}

detailedCheck().catch((error) => {
  console.error("❌ Check failed:", error);
  process.exit(1);
});