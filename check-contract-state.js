import * as fs from "fs";
import { indexerPublicDataProvider } from "@midnight-ntwrk/midnight-js-indexer-public-data-provider";

const TESTNET_CONFIG = {
  indexer: "https://indexer.testnet-02.midnight.network/api/v1/graphql",
  indexerWS: "wss://indexer.testnet-02.midnight.network/api/v1/graphql/ws",
};

const publicDataProvider = indexerPublicDataProvider(
  TESTNET_CONFIG.indexer,
  TESTNET_CONFIG.indexerWS
);

async function check() {

  // Read deployment info
  const deployment = JSON.parse(fs.readFileSync("deployment.json", "utf-8"));
  const contractAddress = deployment.contractAddress;

  console.log(`📍 Contract Address: ${contractAddress}`);

  console.log("Checking via PublicDataProvider...");

  const deployState = await publicDataProvider.queryDeployContractState(
    contractAddress
  );
  console.log("Deploy contract state:", deployState);

  const latestState = await publicDataProvider.queryContractState(
    contractAddress
  );
  console.log("Latest contract state:", latestState);
}

check().catch(console.error);