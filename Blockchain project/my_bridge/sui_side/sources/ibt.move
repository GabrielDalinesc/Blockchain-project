module sui_side::ibt {
    use sui::coin::{Self, Coin, TreasuryCap};
    use sui::transfer;
    use sui::tx_context::{Self, TxContext};
    use std::option;

    public struct IBT has drop {}

    fun init(witness: IBT, ctx: &mut TxContext) {
        let (treasury, metadata) = coin::create_currency(
            witness, 
            9, 
            b"IBT", 
            b"IBT Token", 
            b"Inter Blockchain Token", 
            option::none(), 
            ctx
        );
        transfer::public_freeze_object(metadata);
        transfer::public_transfer(treasury, tx_context::sender(ctx));
    }

    public fun mint(
        cap: &mut TreasuryCap<IBT>, 
        amount: u64, 
        recipient: address, 
        ctx: &mut TxContext
    ) {
        let coin = coin::mint(cap, amount, ctx);
        transfer::public_transfer(coin, recipient);
    }

    public fun burn(
        cap: &mut TreasuryCap<IBT>, 
        coin: Coin<IBT>
    ) {
        coin::burn(cap, coin);
    }
}