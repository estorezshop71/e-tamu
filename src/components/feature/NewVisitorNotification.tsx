import type { FC } from 'react';
import { Bell, Check, Sparkles } from 'lucide-react';
import { Button } from '../ui/Button';

interface NewVisitorNotificationProps {
  newCount: number;
  onDismiss: () => void;
}

export const NewVisitorNotification: FC<NewVisitorNotificationProps> = ({ newCount, onDismiss }) => {
  if (newCount <= 0) return null;

  return (
    <div className="rounded-xl border border-emerald-300 bg-emerald-50/90 p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-fade-in">
      <div className="flex items-start sm:items-center gap-3">
        <div className="w-9 h-9 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-sm">
          <Bell className="w-4 h-4 animate-bounce" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-900 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-emerald-700" />
              Pendaftaran Baru Terdeteksi
            </span>
            <span className="bg-emerald-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
              +{newCount} Baru
            </span>
          </div>
          <p className="text-xs text-emerald-800 mt-0.5">
            Terdapat <strong>{newCount}</strong> pengunjung baru yang mengisi formulir buku tamu.
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 self-end sm:self-center">
        <Button
          variant="outline"
          size="sm"
          onClick={onDismiss}
          className="bg-white text-xs border-emerald-300 text-emerald-800 hover:bg-emerald-100/60"
        >
          <Check className="w-3.5 h-3.5 mr-1" />
          <span>Tandai Telah Dilihat</span>
        </Button>
      </div>
    </div>
  );
};
