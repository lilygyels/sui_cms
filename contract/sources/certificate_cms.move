// File: contract/sources/certificate_cms.move
module contract::certificate_cms {
    use sui::object::{Self, UID};
    use sui::transfer;
    use sui::tx_context::{Self, TxContext};
    use std::string::{Self, String};

    // --- Error Codes for assert statements ---
    const ENotAuthorized: u64 = 1;

    /// Certificate object with detailed fields.
    public struct Certificate has key, store {
        id: UID,
        recipient: address,
        title: String,
        description: String,
        issued_by: address,
        issue_date: u64,
        is_revoked: bool,
    }

    /// Issue a new certificate and transfer it to the recipient.
    public entry fun issue_certificate(
        recipient: address,
        title: String,
        description: String,
        issue_date: u64,
        ctx: &mut TxContext
    ) {
        let cert = Certificate {
            id: object::new(ctx),
            recipient,
            title,
            description,
            issued_by: tx_context::sender(ctx),
            issue_date,
            is_revoked: false,
        };
        // Transfer the certificate directly to the recipient's address.
        transfer::transfer(cert, recipient);
    }

    /// Revoke a certificate. Can only be called by the original issuer.
    public entry fun revoke_certificate(cert: &mut Certificate, ctx: &mut TxContext) {
        // SECURITY CHECK: Assert that the sender of this transaction is the one who issued the certificate.
        assert!(tx_context::sender(ctx) == cert.issued_by, ENotAuthorized);
        cert.is_revoked = true;
    }

    /// Permanently delete a certificate object.
    public entry fun delete_certificate(cert: Certificate) {
        let Certificate { id, .. } = cert;
        object::delete(id);
    }

    /// Transfer a certificate's ownership to a new address.
    public entry fun transfer_certificate(cert: Certificate, new_owner: address) {
        transfer::transfer(cert, new_owner);
    }
}