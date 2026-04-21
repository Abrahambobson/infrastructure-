const hre = require("hardhat");

async function main() {
  const InfrastructureLog = await hre.ethers.getContractFactory("InfrastructureLog");
  const logContract = await InfrastructureLog.deploy();
  await logContract.deployed();
  console.log("InfrastructureLog deployed to:", logContract.address);

  const FundingTracker = await hre.ethers.getContractFactory("FundingTracker");
  const fundingContract = await FundingTracker.deploy();
  await fundingContract.deployed();
  console.log("FundingTracker deployed to:", fundingContract.address);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
