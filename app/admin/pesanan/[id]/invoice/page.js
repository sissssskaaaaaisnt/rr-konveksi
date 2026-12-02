import InvoicePesanan from '@/app/components/ui/InvoicePesanan';

export default function AdminInvoicePesanan() {
  return (
    <div className="min-h-dvh bg-gradient-to-br from-[#e8f4fa] via-[#f0f9ff] to-[#d9eef7] px-4 py-6 sm:px-6 sm:py-8 print:min-h-0 print:bg-white print:p-0">
      <InvoicePesanan role="admin" />
    </div>
  );
}