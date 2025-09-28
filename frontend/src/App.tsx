import { ConnectButton } from '@mysten/dapp-kit';
import { CertificateManager } from './CertificateManager';
import { Verifier } from './Verifier';
import './App.css';
import { Toaster } from 'react-hot-toast';

function App() {
  return (
    <div className="app-container">
      <Toaster position="top-center" reverseOrder={false} />

      <header className="app-header">
        <h1>Certificate Management System</h1>
        <ConnectButton />
      </header>
      <main>
        <div className="left-section">
          <Verifier />
        </div>
        <div className="right-section">
          <CertificateManager />
        </div>
      </main>
    </div>
  );
}

export default App;