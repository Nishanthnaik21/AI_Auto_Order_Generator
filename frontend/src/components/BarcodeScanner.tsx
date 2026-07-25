import { useEffect, useRef, useState } from 'react';
import { Html5QrcodeScanner, Html5QrcodeScanType } from 'html5-qrcode';
import { X } from 'lucide-react';

interface BarcodeScannerProps {
  onScan: (decodedText: string) => void;
  onClose: () => void;
}

export default function BarcodeScanner({ onScan, onClose }: BarcodeScannerProps) {
  const scannerRef = useRef<Html5QrcodeScanner | null>(null);

  useEffect(() => {
    // Initialize scanner
    const scanner = new Html5QrcodeScanner(
      "reader",
      { 
        fps: 10, 
        qrbox: { width: 250, height: 250 },
        supportedScanTypes: [Html5QrcodeScanType.SCAN_TYPE_CAMERA],
      },
      /* verbose= */ false
    );
    scannerRef.current = scanner;

    scanner.render(
      (decodedText) => {
        onScan(decodedText);
        // We typically want to close or pause after a successful scan
        onClose(); 
      },
      (_err) => {
        // Ignored, happens constantly as it tries to read
      }
    );

    return () => {
      if (scannerRef.current) {
        scannerRef.current.clear().catch(e => {
          console.error("Failed to clear scanner", e);
        });
      }
    };
  }, [onScan, onClose]);

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 relative animate-in fade-in slide-in-from-bottom-4 duration-300">
        <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 z-10">
          <X className="w-5 h-5" />
        </button>
        <h3 className="text-lg font-bold text-slate-800 mb-5">Scan Barcode</h3>
        
        <div id="reader" className="w-full overflow-hidden rounded-lg bg-black"></div>
        
        <p className="mt-4 text-sm text-center text-slate-500">
          Position the barcode in the center of the camera view.
        </p>
      </div>
    </div>
  );
}
