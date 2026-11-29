import React, { useState, useEffect } from 'react';
import Preloader from './components/Preloader';
import CenterRestorationStage from './components/CenterRestorationStage';
import TrainedResultsSection from './components/TrainedResultsSection';
import Footer from './components/Footer';

const API_BASE = '/api';

export default function App() {
  const [deviceInfo, setDeviceInfo] = useState({ device: 'CUDA', status: 'ready' });
  const [activeTab, setActiveTab] = useState('restore'); // 'restore' | 'results'

  // Inference Controls State
  const [mode, setMode] = useState('Proposed Adaptive');
  const [sampler, setSampler] = useState('DDIM');
  const [tau, setTau] = useState(0.000015);
  const [seed, setSeed] = useState(42);

  // Image & Result State (Default to Barcelona Team Image on open)
  const [uploadedFile, setUploadedFile] = useState(null);
  const [originalImageUrl, setOriginalImageUrl] = useState('/samples/barcelona_lowlight.png');
  const [enhancedImageUrl, setEnhancedImageUrl] = useState('/samples/barcelona_bright.png');
  const [telemetry, setTelemetry] = useState({
    steps: 5,
    latency_ms: 288.4,
    uncertainty: 0.000014,
    refined: false,
    device: 'CUDA',
    orig_width: 1024,
    orig_height: 640,
    mode: 'Proposed Adaptive',
  });

  // Execution State
  const [isRestoring, setIsRestoring] = useState(false);
  const [restoreError, setRestoreError] = useState(null);

  // Health check & Preload default Barcelona file on load
  useEffect(() => {
    fetch('/api/health')
      .then((res) => res.json())
      .then((data) => setDeviceInfo(data))
      .catch((e) => console.warn('Health check fallback:', e));

    // Preload default Barcelona lowlight image as a File object so user can immediately enhance it
    fetch('/samples/barcelona_lowlight.png')
      .then((res) => res.blob())
      .then((blob) => {
        const defaultFile = new File([blob], 'barcelona_fc.png', { type: 'image/png' });
        setUploadedFile(defaultFile);
      })
      .catch((e) => console.warn('Preload fallback:', e));
  }, []);

  const handleImageFile = (file) => {
    if (!file || !file.type.startsWith('image/')) return;
    setUploadedFile(file);
    const url = URL.createObjectURL(file);
    setOriginalImageUrl(url);
    setEnhancedImageUrl(null);
    setTelemetry(null);
    setRestoreError(null);
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) handleImageFile(file);
  };

  // Support global clipboard paste (Ctrl+V) anywhere on the page
  useEffect(() => {
    const handlePaste = (e) => {
      const items = e.clipboardData?.items;
      if (!items) return;

      for (let i = 0; i < items.length; i++) {
        if (items[i].type.indexOf('image') !== -1) {
          const file = items[i].getAsFile();
          if (file) {
            const pastedFile = new File(
              [file],
              `pasted_${new Date().toISOString().slice(11, 19).replace(/:/g, '')}.png`,
              { type: file.type }
            );
            handleImageFile(pastedFile);
            e.preventDefault();
            break;
          }
        }
      }
    };

    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, []);

  const handleRestore = async () => {
    if (!uploadedFile) return;

    setIsRestoring(true);
    setRestoreError(null);

    const formData = new FormData();
    formData.append('file', uploadedFile);
    formData.append('mode', mode);
    formData.append('sampler', sampler);
    formData.append('tau', tau);
    formData.append('seed', seed);

    try {
      const res = await fetch(`${API_BASE}/restore`, {
        method: 'POST',
        body: formData,
      });

      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.detail || 'Restoration pipeline encountered an error.');
      }

      const data = await res.json();
      setEnhancedImageUrl(data.image);
      setTelemetry({
        steps: data.steps,
        latency_ms: data.latency_ms,
        uncertainty: data.uncertainty,
        refined: data.refined,
        device: data.device,
        orig_width: data.orig_width,
        orig_height: data.orig_height,
        mode: data.mode,
      });
    } catch (err) {
      console.error(err);
      setRestoreError(err.message);
    } finally {
      setIsRestoring(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-[#f4f4f5] flex flex-col font-sans selection:bg-white/20 selection:text-white">
      {/* Loading Screen on Page Open */}
      <Preloader onReady={(info) => setDeviceInfo(info)} />

      {/* Main Workspace (Krea 2-Column Split Hero Layout) */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 w-full flex-1 flex flex-col justify-center">
        {activeTab === 'restore' ? (
          <CenterRestorationStage
            uploadedFile={uploadedFile}
            originalImageUrl={originalImageUrl}
            enhancedImageUrl={enhancedImageUrl}
            telemetry={telemetry}
            isRestoring={isRestoring}
            restoreError={restoreError}
            onFileUpload={handleFileUpload}
            onImageSelect={handleImageFile}
            onRestore={handleRestore}
            onShowBenchmark={() => setActiveTab('results')}
            mode={mode}
            setMode={setMode}
            sampler={sampler}
            setSampler={setSampler}
            tau={tau}
            setTau={setTau}
            seed={seed}
            setSeed={setSeed}
          />
        ) : (
          /* Separate Trained Results & Benchmark View */
          <TrainedResultsSection
            uploadedFile={uploadedFile}
            sampler={sampler}
            tau={tau}
            seed={seed}
            backendUrl={API_BASE}
            onBack={() => setActiveTab('restore')}
          />
        )}
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
}
