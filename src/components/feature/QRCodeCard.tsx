import { FC, useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { QrCode, Copy, Check, Download, AlertTriangle } from 'lucide-react';
import { Button } from '../ui/Button';

export const QRCodeCard: FC = () => {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);
  const [targetUrl, setTargetUrl] = useState<string>('');
  const [isLocalhost, setIsLocalhost] = useState<boolean>(false);

  useEffect(() => {
    const envUrl = import.meta.env.VITE_PUBLIC_FORM_URL;
    let url = envUrl;

    if (!url && typeof window !== 'undefined') {
      url = `${window.location.origin}/daftar-tamu`;
    }

    if (url) {
      setTargetUrl(url);
      setIsLocalhost(url.includes('localhost') || url.includes('127.0.0.1'));

      QRCode.toDataURL(url, {
        width: 256,
        margin: 2,
        color: {
          dark: '#0B3D26', // Brand primary
          light: '#FFFFFF',
        },
      })
        .then((dataUri) => setQrDataUrl(dataUri))
        .catch((err) => console.error('Failed to generate QR Code:', err));
    }
  }, []);

  const handleCopyLink = () => {
    if (!targetUrl) return;
    navigator.clipboard.writeText(targetUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadQR = () => {
    if (!qrDataUrl) return;
    const link = document.createElement('a');
    link.href = qrDataUrl;
    link.download = 'QR-Buku-Tamu-PT-Greentech.png';
    link.click();
  };

  return (
    <div className="rounded-xl border border-brand-border bg-white p-5 shadow-sm space-y-4">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-lg bg-emerald-100 text-brand-accent-fg flex items-center justify-center">
          <QrCode className="w-4 h-4" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-brand-text">Scan via Ponsel Tamu</h3>
          <p className="text-xs text-brand-text-muted">Akses formulir digital langsung di smartphone</p>
        </div>
      </div>

      {/* QR Display */}
      <div className="bg-brand-surface-muted border border-brand-border/60 rounded-xl p-4 flex flex-col items-center justify-center">
        {qrDataUrl ? (
          <img
            src={qrDataUrl}
            alt="QR Code Buku Tamu PT Greentech Indonesia"
            className="w-44 h-44 rounded-lg bg-white p-2 shadow-inner border border-brand-border/40"
          />
        ) : (
          <div className="w-44 h-44 rounded-lg bg-white flex items-center justify-center text-xs text-slate-400">
            Menyiapkan QR...
          </div>
        )}

        <div className="mt-3 text-center">
          <span className="text-[11px] font-mono text-brand-text-muted break-all max-w-[200px] block truncate">
            {targetUrl}
          </span>
        </div>
      </div>

      {isLocalhost && (
        <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-[11px] text-amber-800 flex items-start gap-1.5">
          <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
          <span>
            QR mengarah ke <code>localhost</code>. Agar dapat di-scan dari HP lain dalam jaringan yang sama, atur <code>VITE_PUBLIC_FORM_URL</code> ke IP LAN Anda di file <code>.env</code>.
          </span>
        </div>
      )}

      {/* Action Buttons */}
      <div className="grid grid-cols-2 gap-2 pt-1">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleCopyLink}
          className="text-xs flex items-center justify-center gap-1.5"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copied ? 'Tersalin!' : 'Salin Tautan'}</span>
        </Button>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleDownloadQR}
          className="text-xs flex items-center justify-center gap-1.5"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Unduh QR</span>
        </Button>
      </div>
    </div>
  );
};
