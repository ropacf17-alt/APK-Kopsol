import React from 'react';
import * as XLSX from 'xlsx';
import { jsPDF } from 'jspdf';
import { FileSpreadsheet, FileText, Printer, Download } from 'lucide-react';

interface ExportButtonsProps {
  filename?: string;
  data: Record<string, any>[];
  title?: string;
}

export const ExportButtons: React.FC<ExportButtonsProps> = ({
  filename = 'laporan',
  data,
  title = 'Laporan Sistem Karyawan',
}) => {
  const exportExcel = () => {
    if (!data || data.length === 0) return alert('Tidak ada data untuk diexport.');
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Laporan');
    XLSX.writeFile(workbook, `${filename}_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  const exportCSV = () => {
    if (!data || data.length === 0) return alert('Tidak ada data untuk diexport.');
    const worksheet = XLSX.utils.json_to_sheet(data);
    const csvOutput = XLSX.utils.sheet_to_csv(worksheet);
    const blob = new Blob([csvOutput], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${filename}_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportPDF = () => {
    if (!data || data.length === 0) return alert('Tidak ada data untuk diexport.');
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text(title, 14, 20);
    doc.setFontSize(10);
    doc.text(`Dicetak pada: ${new Date().toLocaleString('id-ID')}`, 14, 28);

    let y = 38;
    const keys = Object.keys(data[0]).slice(0, 5); // limit columns for basic fit
    doc.setFont('helvetica', 'bold');
    doc.text(keys.join(' | '), 14, y);
    y += 8;
    doc.setFont('helvetica', 'normal');

    data.forEach((row) => {
      if (y > 280) {
        doc.addPage();
        y = 20;
      }
      const vals = keys.map((k) => String(row[k] ?? ''));
      doc.text(vals.join(' | '), 14, y);
      y += 7;
    });

    doc.save(`${filename}_${new Date().toISOString().split('T')[0]}.pdf`);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="flex flex-wrap items-center gap-2 print:hidden">
      <button
        onClick={exportExcel}
        className="inline-flex items-center space-x-1.5 px-3 py-1.5 bg-emerald-600 text-white text-xs font-medium rounded-lg hover:bg-emerald-700 transition shadow-sm"
      >
        <FileSpreadsheet className="w-3.5 h-3.5" />
        <span>Export Excel</span>
      </button>

      <button
        onClick={exportCSV}
        className="inline-flex items-center space-x-1.5 px-3 py-1.5 bg-teal-600 text-white text-xs font-medium rounded-lg hover:bg-teal-700 transition shadow-sm"
      >
        <Download className="w-3.5 h-3.5" />
        <span>Export CSV</span>
      </button>

      <button
        onClick={exportPDF}
        className="inline-flex items-center space-x-1.5 px-3 py-1.5 bg-rose-600 text-white text-xs font-medium rounded-lg hover:bg-rose-700 transition shadow-sm"
      >
        <FileText className="w-3.5 h-3.5" />
        <span>Export PDF</span>
      </button>

      <button
        onClick={handlePrint}
        className="inline-flex items-center space-x-1.5 px-3 py-1.5 bg-slate-700 text-white text-xs font-medium rounded-lg hover:bg-slate-800 transition shadow-sm"
      >
        <Printer className="w-3.5 h-3.5" />
        <span>Cetak</span>
      </button>
    </div>
  );
};
