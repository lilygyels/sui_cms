import { useState, useEffect } from 'react';
import {
    useSignAndExecuteTransaction,
    useCurrentAccount,
    useSuiClient,
} from '@mysten/dapp-kit';
import { TransactionBlock } from '@mysten/sui.js/transactions';
import toast from 'react-hot-toast';

// =========================================================================
// PASTE YOUR PACKAGE ID FROM THE 'sui client publish' COMMAND HERE
const PACKAGE_ID = '0xfc81d90e038c3d4b930735f7f5d3c0aeee199abb3b5d7e519389a547e1a7207a'; 
// =========================================================================

const CERTIFICATE_TYPE = `${PACKAGE_ID}::certificate_cms::Certificate`;
type Certificate = { data: { objectId: string; content: { fields: { title: string; description: string; issue_date: string; is_revoked: boolean; issued_by: string; } } } };

export function CertificateManager() {
    const { mutate: signAndExecute } = useSignAndExecuteTransaction();
    const account = useCurrentAccount();
    const suiClient = useSuiClient();
    const [recipient, setRecipient] = useState('');
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [newRecipient, setNewRecipient] = useState('');
    const [selectedCert, setSelectedCert] = useState<Certificate | null>(null);
    const [ownedCerts, setOwnedCerts] = useState<Certificate[]>([]);
    const [isPending, setIsPending] = useState(false);

    const fetchCertificates = async () => {
        if (!account?.address) return;
        setIsPending(true);
        try {
            const response = await suiClient.getOwnedObjects({
                owner: account.address,
                filter: { StructType: CERTIFICATE_TYPE },
                options: { showContent: true },
            });
            setOwnedCerts(response.data as Certificate[]);
        } catch (err) {
            console.error('Error fetching certificates:', err);
            toast.error("Could not fetch certificates.");
        } finally {
            setIsPending(false);
        }
    };

    useEffect(() => {
        if (account) {
            setRecipient(account.address);
            fetchCertificates();
        } else {
            setOwnedCerts([]);
        }
    }, [account]);
    
    const handleTransaction = (txb: TransactionBlock, successMessage: string) => {
        const id = toast.loading('Processing transaction...');
        signAndExecute(
            { transaction: txb.serialize() },
            {
                onSuccess: () => {
                    toast.success(successMessage, { id });
                    fetchCertificates();
                    setSelectedCert(null);
                    setNewRecipient('');
                },
                onError: (err) => {
                    toast.error(`Error: ${err.message}`, { id });
                },
            }
        );
    };

    const handleIssueCertificate = () => {
        if (!recipient || !title || !description) {
            return toast.error('Please fill all fields.');
        }
        const txb = new TransactionBlock();
        txb.moveCall({
            target: `${PACKAGE_ID}::certificate_cms::issue_certificate`,
            arguments: [
                txb.pure(recipient),
                txb.pure(title),
                txb.pure(description),
                txb.pure(Date.now().toString()),
            ],
        });
        handleTransaction(txb, 'Certificate issued successfully!');
    };

    const handleRevokeCertificate = () => {
        if (!selectedCert) return;
        const txb = new TransactionBlock();
        txb.moveCall({
            target: `${PACKAGE_ID}::certificate_cms::revoke_certificate`,
            arguments: [txb.object(selectedCert.data.objectId)],
        });
        handleTransaction(txb, 'Certificate has been revoked.');
    };

    const handleDeleteCertificate = () => {
        if (!selectedCert) return;
        const txb = new TransactionBlock();
        txb.moveCall({
            target: `${PACKAGE_ID}::certificate_cms::delete_certificate`,
            arguments: [txb.object(selectedCert.data.objectId)],
        });
        handleTransaction(txb, 'Certificate has been deleted.');
    };
    
    const handleTransferCertificate = () => {
        if (!selectedCert || !newRecipient) return toast.error('Please select a certificate and enter a new recipient.');
        const txb = new TransactionBlock();
        txb.moveCall({
            target: `${PACKAGE_ID}::certificate_cms::transfer_certificate`,
            arguments: [txb.object(selectedCert.data.objectId), txb.pure(newRecipient)],
        });
        handleTransaction(txb, 'Certificate transferred successfully.');
    };

    if (!account) return <div className="form-section"><h2>Please connect your wallet to manage your certificates.</h2></div>;

    return (
        <>
            <div className="form-section">
                <h2>Issue New Certificate</h2>
                <div className="input-group"><label>Recipient Address</label><input type="text" value={recipient} onChange={(e) => setRecipient(e.target.value)} /></div>
                <div className="input-group"><label>Certificate Title</label><input type="text" placeholder="e.g., Sui Developer Certification" value={title} onChange={(e) => setTitle(e.target.value)} /></div>
                <div className="input-group"><label>Description</label><input type="text" placeholder="e.g., For successful completion of the Move course" value={description} onChange={(e) => setDescription(e.target.value)} /></div>
                <button className="btn-primary" onClick={handleIssueCertificate}>Issue Certificate</button>
            </div>

            <div className="list-section">
                <h2>My Certificates</h2>
                {isPending && <p>Loading your certificates...</p>}
                {ownedCerts.length === 0 && !isPending && <p>You do not own any certificates yet.</p>}
                <div className="cert-list">
                    {ownedCerts.map((cert) => (
                        <div key={cert.data.objectId} className={`cert-card ${selectedCert?.data.objectId === cert.data.objectId ? 'selected' : ''}`} onClick={() => setSelectedCert(cert)}>
                            <p><strong>Title:</strong> {cert.data.content.fields.title}</p>
                            <p><strong>Description:</strong> {cert.data.content.fields.description}</p>
                            <p><strong>Issued On:</strong> {new Date(parseInt(cert.data.content.fields.issue_date)).toLocaleDateString()}</p>
                            <p><strong>Status:</strong><span className={cert.data.content.fields.is_revoked ? 'status revoked' : 'status valid'}>{cert.data.content.fields.is_revoked ? 'Revoked' : 'Valid'}</span></p>
                            <p><small><strong>ID:</strong> {cert.data.objectId}</small></p>
                            <p><small><strong>Issued By:</strong> {cert.data.content.fields.issued_by}</small></p>
                        </div>
                    ))}
                </div>
            </div>

            {selectedCert && (
                <div className="manage-section">
                    <h3>Manage Certificate</h3>
                    <p><strong>Selected ID:</strong> {selectedCert.data.objectId}</p>
                    <div><button onClick={handleRevokeCertificate}>Revoke</button><button className="btn-danger" onClick={handleDeleteCertificate}>Delete</button></div>
                    <hr style={{margin: '1.5rem 0', border: 'none', borderTop: '1px solid var(--border-color)'}}/><h4>Transfer Certificate</h4>
                    <div className="input-group"><label>New Recipient Address</label><input type="text" placeholder="Enter new owner's address" value={newRecipient} onChange={(e) => setNewRecipient(e.target.value)} /></div>
                    <button className="btn-primary" onClick={handleTransferCertificate}>Confirm Transfer</button>
                </div>
            )}
        </>
    );
}