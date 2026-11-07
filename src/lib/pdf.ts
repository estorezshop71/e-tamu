import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Visitor } from '../domain/types';
import { VISITOR_STATUS_LABELS, VISIT_PURPOSE_LABELS } from '../domain/constants';
import { formatWIB, getTodayWIBString } from './datetime';

export function exportVisitorsToPDF(visitors: Visitor[]): void {
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4',
  });

  const printTimeWIB = formatWIB(new Date().toISOString());
  const todayDateString = getTodayWIBString();

  // 1. Header Dokumen
  doc.setFillColor(11, 61, 38); // #0B3D26
  doc.rect(0, 0, 297, 24, 'F');

  // Judul Perusahaan
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(255, 255, 255);
  doc.text('PT GREENTECH INDONESIA', 14, 12);

  // Subjudul
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(167, 243, 198); // #A7F3C6 (Brand Accent)
  doc.text('Sistem Buku Tamu Digital — Rekapitulasi Data Pengunjung', 14, 18);

  // Metadata Cetak di Pojok Kanan Atas
  doc.setFontSize(8);
  doc.setTextColor(255, 255, 255);
  doc.text(`Waktu Cetak: ${printTimeWIB}`, 283, 12, { align: 'right' });
  doc.text(`Total Tamu Aktif: ${visitors.length}`, 283, 18, { align: 'right' });

  // 2. Baris Ringkasan
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105); // #475569
  doc.text(
    `Laporan ini mencakup seluruh data pengunjung aktif pada sistem front desk PT Greentech Indonesia.`,
    14,
    32
  );

  // 3. Persiapan Data Tabel
  const tableRows = visitors.map((visitor, index) => {
    return [
      String(index + 1),
      formatWIB(visitor.registeredAt),
      visitor.fullName + (visitor.isSample ? ' (Data Demo)' : ''),
      visitor.institution,
      VISIT_PURPOSE_LABELS[visitor.visitPurpose] || visitor.visitPurpose,
      VISITOR_STATUS_LABELS[visitor.status] || visitor.status,
    ];
  });

  // 4. Render Tabel menggunakan autoTable
  autoTable(doc, {
    startY: 36,
    head: [['No', 'Waktu Kedatangan (WIB)', 'Nama Pengunjung', 'Instansi / Perusahaan', 'Tujuan Kunjungan', 'Status']],
    body: tableRows,
    theme: 'grid',
    headStyles: {
      fillColor: [11, 61, 38], // #0B3D26
      textColor: [255, 255, 255],
      fontSize: 9,
      fontStyle: 'bold',
      halign: 'left',
    },
    styles: {
      font: 'helvetica',
      fontSize: 8.5,
      cellPadding: 3,
      lineColor: [217, 222, 238], // #D9DEEE
      lineWidth: 0.2,
      textColor: [15, 23, 42], // #0F172A
    },
    alternateRowStyles: {
      fillColor: [248, 249, 255], // #F8F9FF
    },
    columnStyles: {
      0: { cellWidth: 12, halign: 'center' }, // No
      1: { cellWidth: 42 },                   // Waktu
      2: { cellWidth: 55, fontStyle: 'bold' },// Nama
      3: { cellWidth: 65 },                   // Instansi
      4: { cellWidth: 55 },                   // Tujuan
      5: { cellWidth: 40 },                   // Status
    },
    didDrawPage: (data) => {
      // Footer Nomor Halaman
      const pageCount = (doc as unknown as { internal: { getNumberOfPages: () => number } }).internal.getNumberOfPages();
      doc.setFontSize(8);
      doc.setTextColor(148, 163, 184); // #94A3B8
      doc.text(
        `Halaman ${data.pageNumber} dari ${pageCount} — Dokumen Resmi PT Greentech Indonesia`,
        14,
        205
      );
    },
  });

  // 5. Simpan Berkas PDF
  doc.save(`Rekap-Tamu-Greentech-${todayDateString}.pdf`);
}
