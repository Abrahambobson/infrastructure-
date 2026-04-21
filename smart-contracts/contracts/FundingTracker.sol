// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract FundingTracker {
    struct Project {
        string name;
        address donor;
        uint256 totalBudget;
        uint256 disbursed;
        bool isCompleted;
        mapping(uint256 => Milestone) milestones;
        uint256 milestoneCount;
    }

    struct Milestone {
        string description;
        uint256 amount;
        bool isReached;
        bool isPaid;
    }

    mapping(uint256 => Project) public projects;
    uint256 public projectCount;

    event ProjectCreated(uint256 projectId, string name, address donor, uint256 totalBudget);
    event MilestoneReached(uint256 projectId, uint256 milestoneId);
    event FundDisbursed(uint256 projectId, uint256 milestoneId, uint256 amount);

    function createProject(string memory _name, uint256 _totalBudget) public {
        projectCount++;
        Project storage p = projects[projectCount];
        p.name = _name;
        p.donor = msg.sender;
        p.totalBudget = _totalBudget;
        p.disbursed = 0;
        p.isCompleted = false;

        emit ProjectCreated(projectCount, _name, msg.sender, _totalBudget);
    }

    function addMilestone(uint256 _projectId, string memory _description, uint256 _amount) public {
        Project storage p = projects[_projectId];
        require(msg.sender == p.donor, "Only donor can add milestones");
        
        p.milestoneCount++;
        p.milestones[p.milestoneCount] = Milestone({
            description: _description,
            amount: _amount,
            isReached: false,
            isPaid: false
        });
    }

    function markMilestoneReached(uint256 _projectId, uint256 _milestoneId) public {
        Project storage p = projects[_projectId];
        Milestone storage m = p.milestones[_milestoneId];
        m.isReached = true;

        emit MilestoneReached(_projectId, _milestoneId);
    }

    function disburseFunds(uint256 _projectId, uint256 _milestoneId) public {
        Project storage p = projects[_projectId];
        Milestone storage m = p.milestones[_milestoneId];
        require(m.isReached, "Milestone not reached");
        require(!m.isPaid, "Milestone already paid");
        
        m.isPaid = true;
        p.disbursed += m.amount;

        emit FundDisbursed(_projectId, _milestoneId, m.amount);
    }
}
