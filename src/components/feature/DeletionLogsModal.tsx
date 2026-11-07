import { FC, useEffect, useState } from 'react';
import { DeletionLog } from '../../domain/types';
import { visitorRepository } from '../../data';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { formatWIB } from '../../lib/datetime';
import { History, Clock, FileText } from 'lucide-react';

interface DeletionLogsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DeletionLogsModal: FC<DeletionLogsModalProps> = ({ isOpen, onClose }) => {
  const [logs, setLogs] = useState<DeletionLog[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setLoading(true);
      visitorRepository.getDeletionLogs().then((res) => {
        setLogs(res);
        setLoading(false);
      });
    }
  }, [isOpen]);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Riwayat Log Penghapusan Data"
      subtitle="Audit pencatatan penghapusan buku tamu PT Greentech Indonesia"
      maxWidth="xl"
    >
      <div className="space-y-4">
        {loading ? (
          <div className="py-8 text-center text-xs text-brand-text-muted">
            Memuat riwayat log...
          </div>
        ) : logs.length === 0 ? (
          <div className="p-8 text-center text-brand-text-muted space-y-2">
            <History className="w-8 h-8 mx-auto text-slate-300" />
            <p className="text-sm font-semibold text-slate-600">Belum Ada Riwayat Penghapusan</p>
            <p className="text-xs text-slate-400">
              Setiap kali data pengunjung dihapus dengan alasan, riwayatnya akan tersimpan di sini.
            </p>
          </div>
        ) : (
          <div className="max-h-[60vh] overflow-y-auto divide-y divide-brand-border/60 border border-brand-border rounded-xl">
            {logs.map((log) => (
              <div key={log.id} className="p-4 space-y-2 bg-white hover:bg-slate-50 transition-colors">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <div className="font-semibold text-sm text-brand-text">
                    {log.visitorName}{' '}
                    <span className="text-xs font-normal text-brand-text-muted">
                      ({log.institution})
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-slate-500 font-mono">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    <span>{formatWIB(log.deletedAt)}</span>
                  </div>
                </div>

                <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700 flex items-start gap-2">
                  <FileText className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-slate-800">Alasan: </span>
                    <span>{log.reason}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="pt-3 border-t border-brand-border flex justify-end">
          <Button variant="secondary" size="sm" onClick={onClose} className="text-xs">
            Tutup
          </Button>
        </div>
      </div>
    </Modal>
  );
};
