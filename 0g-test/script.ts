import { ethers } from "ethers";
import { createZGComputeNetworkBroker } from "@0glabs/0g-serving-broker";

// Disable SSL certificate verification for testnet
process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";

// Configure provider with static network to avoid detection issues
const provider = new ethers.JsonRpcProvider(
  "https://evmrpc-testnet.0g.ai",
  undefined,
  {
    staticNetwork: true,
  }
);

const wallet = new ethers.Wallet(
  "b7b00c1254db5fc6e025606c78ff1803c9b452d6194822fbef7b0d6762e617f5",
  provider
);

async function main() {
  try {
    console.log("Creating broker...");
    const broker = await createZGComputeNetworkBroker(wallet);

    console.log("Listing services...");
    const services = await broker.inference.listService();
    console.log("Available services:", services);

    // Display service details
    console.log("\n=== Service Details ===");
    for (const service of services) {
      console.log(`Provider: ${service[0]}`);
      console.log(`Type: ${service[1]}`);
      console.log(`Endpoint: ${service[2]}`);
      console.log(`Price: ${ethers.formatEther(service[3])} OG`);
      console.log(`Max Price: ${ethers.formatEther(service[4])} OG`);
      console.log(`Model: ${service[6]}`);
      console.log(`Platform: ${service[7]}`);
      console.log("---");
    }

    console.log("Getting ledger...");
    const ledger = await broker.ledger.getLedger();
    console.log(`
=== Account Information ===
Balance: ${ethers.formatEther(ledger.availableBalance)} OG
Locked: ${ethers.formatEther(ledger.totalBalance)} OG
Account: ${ledger.user}
Providers: ${ledger.inferenceProviders}
    `);

    // Try to connect to a provider (with error handling)
    const providerAddress = "0x3feE5a4dd5FDb8a32dDA97Bed899830605dBD9D3";
    console.log(`\nAttempting to connect to provider: ${providerAddress}`);

    try {
      await broker.inference.acknowledgeProviderSigner(providerAddress);
      console.log("✓ Successfully acknowledged provider signer");

      const { endpoint, model } = await broker.inference.getServiceMetadata(
        providerAddress
      );
      console.log(
        `✓ Service metadata retrieved - Endpoint: ${endpoint}, Model: ${model}`
      );

      const headers = await broker.inference.getRequestHeaders(
        providerAddress,
        "hey there"
      );
      console.log("✓ Request headers generated:", headers);
    } catch (providerError) {
      console.log(`⚠ Provider connection failed: ${providerError.message}`);
      console.log(
        "This is expected if the provider is not currently accessible."
      );
    }
  } catch (error) {
    console.error("Error details:", {
      message: error.message,
      code: error.code,
      stack: error.stack,
    });
    process.exitCode = 1;
  }
}

main();
