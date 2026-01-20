pragma solidity ^0.8.13;

import "forge-std/ERC20.sol";

contract IBT is ERC20 {
    address public owner;

    constructor(string memory name, string memory symbol) ERC20(name, symbol, 18) {
        owner = msg.sender;
    }

    function mint(address to, uint256 amount) public {
        require(msg.sender == owner, "Only owner can mint");
        _mint(to, amount);
    }

    function burn(uint256 amount) public {
        _burn(msg.sender, amount);
    }
}