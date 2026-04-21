// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract InfrastructureLog {
    struct LogEntry {
        string assetId;
        string eventType; // e.g., MAINTENANCE, FAILURE, ANOMALY
        string description;
        uint256 timestamp;
        string dataHash; // IPFS or off-chain data hash
    }

    mapping(string => LogEntry[]) private assetLogs;
    LogEntry[] public allLogs;

    event NewLog(string assetId, string eventType, uint256 timestamp);

    function addLog(
        string memory _assetId,
        string memory _eventType,
        string memory _description,
        string memory _dataHash
    ) public {
        LogEntry memory newLog = LogEntry({
            assetId: _assetId,
            eventType: _eventType,
            description: _description,
            timestamp: block.timestamp,
            dataHash: _dataHash
        });

        assetLogs[_assetId].push(newLog);
        allLogs.push(newLog);

        emit NewLog(_assetId, _eventType, block.timestamp);
    }

    function getAssetLogs(string memory _assetId) public view returns (LogEntry[] memory) {
        return assetLogs[_assetId];
    }

    function getAllLogs() public view returns (LogEntry[] memory) {
        return allLogs;
    }
}
