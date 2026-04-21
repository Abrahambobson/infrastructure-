const { ethers } = require('ethers');

// ABI (Application Binary Interface) of the smart contract
const InfrastructureLogABI = [
  "function addLog(string _assetId, string _eventType, string _description, string _dataHash) public",
  "function getAssetLogs(string _assetId) public view returns (tuple(string assetId, string eventType, string description, uint256 timestamp, string dataHash)[])",
  "function getAllLogs() public view returns (tuple(string assetId, string eventType, string description, uint256 timestamp, string dataHash)[])"
];

const contractAddress = process.env.CONTRACT_ADDRESS || "0x0000000000000000000000000000000000000000";
const providerUrl = process.env.RPC_URL || "http://localhost:8545";
const privateKey = process.env.PRIVATE_KEY || "0x0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef";

// Mocking for demonstration if no real provider exists
let isMockMode = !process.env.RPC_URL;
let mockLogs = [];

const logInfrastructureEvent = async (assetId, eventType, description, dataHash) => {
    if (isMockMode) {
        console.log(`[BLOCKCHAIN MOCK] Logging event for ${assetId}: ${eventType}`);
        mockLogs.push({
            assetId,
            eventType,
            description,
            timestamp: Math.floor(Date.now() / 1000),
            dataHash
        });
        return { success: true };
    }

    try {
        const provider = new ethers.JsonRpcProvider(providerUrl);
        const wallet = new ethers.Wallet(privateKey, provider);
        const contract = new ethers.Contract(contractAddress, InfrastructureLogABI, wallet);

        const tx = await contract.addLog(assetId, eventType, description, dataHash);
        await tx.wait();
        return { success: true, hash: tx.hash };
    } catch (error) {
        console.error('Blockchain logging error:', error);
        throw error;
    }
};

const getAllLogs = async () => {
    if (isMockMode) {
        return mockLogs;
    }

    try {
        const provider = new ethers.JsonRpcProvider(providerUrl);
        const contract = new ethers.Contract(contractAddress, InfrastructureLogABI, provider);
        const logs = await contract.getAllLogs();
        return logs.map(log => ({
            assetId: log.assetId,
            eventType: log.eventType,
            description: log.description,
            timestamp: Number(log.timestamp),
            dataHash: log.dataHash
        }));
    } catch (error) {
        console.error('Blockchain read error:', error);
        throw error;
    }
};

module.exports = {
    logInfrastructureEvent,
    getAllLogs
};
