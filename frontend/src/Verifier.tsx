import { useState } from 'react';
import { useSuiClient } from '@mysten/dapp-kit';
import toast from 'react-hot-toast';

type CertData = {
    title: string;
    description: string;
    is_revoked: boolean;
    issued_by: string;
    recipient: string;
    issue_date: string;
};

export function Verifier() {
    const suiClient = useSuiClient();
    const [objectId, setObjectId] = useState('');
    const [certData, setCertData] = useState<CertData | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const handleVerify = async () => {
        if (!objectId.trim()) return;
        setIsLoading(true);
        setCertData(null);

        toast.promise(
            suiClient.getObject({
                id: objectId.trim(),
                options: { showContent: true },
            }),
            {
                loading: 'Verifying on the Sui network...',
                success: (response) => {
                    if (response.data?.content?.fields) {
                        setCertData(response.data.content.fields as CertData);
                        return 'Verification successful!';
                    } else {
                        throw new Error('Certificate not found or data is invalid.');
                    }
                },
                error: (err) => `Verification failed: ${err.message}`,
            }
        ).finally(() => {
            setIsLoading(false);
        });
    };

    return (
        <div className="list-section">
            <h2>Public Certificate Verifier</h2>
            <p>Enter any Certificate Object ID to verify its status on the Sui blockchain.</p>
            <div className="input-group">
                <label>Certificate Object ID</label>
                <input
                    type="text"
                    placeholder="0x..."
                    value={objectId}
                    onChange={(e) => setObjectId(e.target.value)}
                />
            </div>
            <button className="btn-primary" onClick={handleVerify} disabled={isLoading}>
                {isLoading ? 'Verifying...' : 'Verify'}
            </button>

            {certData && (
                <div className="cert-card" style={{marginTop: '1.5rem', cursor: 'default'}}>
                    <h3>Verification Result: <span className={certData.is_revoked ? 'status revoked' : 'status valid'}>{certData.is_revoked ? 'REVOKED' : 'VALID'}</span></h3>
                    <p><strong>Title:</strong> {certData.title}</p>
                    <p><strong>Description:</strong> {certData.description}</p>
                    <p><strong>Issued To (Original Recipient):</strong> {certData.recipient}</p>
                    <p><strong>Issued By:</strong> {certData.issued_by}</p>
                    <p><strong>Issued On:</strong> {new Date(parseInt(certData.issue_date)).toLocaleDateString()}</p>
                </div>
            )}
        </div>
    );
}