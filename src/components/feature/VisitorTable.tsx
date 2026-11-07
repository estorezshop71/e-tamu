import type { FC } from 'react';
import { Visitor } from '../../domain/types';
import { VISIT_PURPOSE_LABELS } from '../../domain/constants';
import { StatusBadge } from '../ui/Badge';
import { formatWIB, formatTimeWIB, isTodayWIB } from '../../lib/datetime';
import { Users, Clock, Building, Briefcase } from 'lucide-react';

interface VisitorTableProps {
  visitors: Visitor[];
  onSelectVisitor?: (visitor: Visitor) => void;
  onEditVisitor?: (visitor: Visitor) => void;
  onDeleteVisitor?: (visitor: Visitor) => void;
  onStatusChange?: (visitor: Visitor) => void;
}

export const VisitorTable: FC<VisitorTableProps> = ({
  visitors,
  onSelectVisitor,
  onEditVisitor,
  onDeleteVisitor,
  onStatusChange,
}) => {
  if (visitors.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-brand-border p-12 text-center space-y-3">
        <div className="w-12 h-12 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mx-auto">
          <Users className="w-6 h-6" />
        </div>
        <div className="space-y-1">
          <h3 className="text-base font-bold text-brand-text">Belum Ada Tamu Terdaftar</h3>
          <p className="text-xs text-brand-text-muted max-w-sm mx-auto">
            Data pengunjung yang mengisi formulir pendaftaran buku tamu akan ditampilkan di sini.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-brand-border shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm border-collapse">
          <thead>
            <tr className="bg-brand-surface-muted/60 border-b border-brand-border text-[11px] font-bold uppercase tracking-wider text-brand-text-muted">
              <th scope="col" className="py-3.5 px-4 sm:px-6">Waktu Kedatangan</th>
              <th scope="col" className="py-3.5 px-4 sm:px-6">Nama Pengunjung</th>
              <th scope="col" className="py-3.5 px-4 sm:px-6">Instansi / Perusahaan</th>
              <th scope="col" className="py-3.5 px-4 sm:px-6">Tujuan Kunjungan</th>
              <th scope="col" className="py-3.5 px-4 sm:px-6">Status</th>
              <th scope="col" className="py-3.5 px-4 sm:px-6 text-right">Tindakan</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-brand-border/60">
            {visitors.map((visitor) => {
              const isToday = isTodayWIB(visitor.registeredAt);

              return (
                <tr
                  key={visitor.id}
                  className="hover:bg-slate-50/80 transition-colors group"
                >
                  {/* Waktu */}
                  <td className="py-4 px-4 sm:px-6 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      <div>
                        <div className="font-mono text-xs font-semibold text-brand-text">
                          {formatTimeWIB(visitor.registeredAt)}
                        </div>
                        {!isToday && (
                          <div className="text-[10px] text-slate-400">
                            {formatWIB(visitor.registeredAt, { day: 'numeric', month: 'short' })}
                          </div>
                        )}
                      </div>
                    </div>
                  </td>

                  {/* Nama Pengunjung */}
                  <td className="py-4 px-4 sm:px-6">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-brand-text">
                        {visitor.fullName}
                      </span>
                      {visitor.isSample && (
                        <span className="text-[10px] font-semibold bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded border border-slate-200">
                          Data Demo
                        </span>
                      )}
                    </div>
                  </td>

                  {/* Instansi */}
                  <td className="py-4 px-4 sm:px-6 text-slate-600">
                    <div className="flex items-center gap-1.5">
                      <Building className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="truncate max-w-[200px]">{visitor.institution}</span>
                    </div>
                  </td>

                  {/* Tujuan */}
                  <td className="py-4 px-4 sm:px-6 text-slate-600">
                    <div className="flex items-center gap-1.5">
                      <Briefcase className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="truncate max-w-[180px]">
                        {VISIT_PURPOSE_LABELS[visitor.visitPurpose] || visitor.visitPurpose}
                      </span>
                    </div>
                  </td>

                  {/* Status Badge */}
                  <td className="py-4 px-4 sm:px-6 whitespace-nowrap">
                    <StatusBadge status={visitor.status} />
                  </td>

                  {/* Actions (Interaktif penuh di Tahap 4) */}
                  <td className="py-4 px-4 sm:px-6 text-right whitespace-nowrap">
                    <div className="flex items-center justify-end gap-1.5">
                      {onStatusChange && (
                        <button
                          type="button"
                          onClick={() => onStatusChange(visitor)}
                          className="text-xs text-brand-primary font-semibold hover:underline px-2 py-1"
                        >
                          Ubah Status
                        </button>
                      )}

                      {onSelectVisitor && (
                        <button
                          type="button"
                          onClick={() => onSelectVisitor(visitor)}
                          className="text-xs text-slate-600 hover:text-brand-primary px-2 py-1 rounded hover:bg-slate-100 transition-colors"
                        >
                          Detail
                        </button>
                      )}

                      {onEditVisitor && (
                        <button
                          type="button"
                          onClick={() => onEditVisitor(visitor)}
                          className="text-xs text-slate-600 hover:text-brand-primary px-2 py-1 rounded hover:bg-slate-100 transition-colors"
                        >
                          Edit
                        </button>
                      )}

                      {onDeleteVisitor && (
                        <button
                          type="button"
                          onClick={() => onDeleteVisitor(visitor)}
                          className="text-xs text-brand-danger hover:bg-red-50 px-2 py-1 rounded transition-colors"
                        >
                          Hapus
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
