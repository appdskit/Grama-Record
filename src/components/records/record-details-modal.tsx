
"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogClose } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import type { DeathRecord } from "@/lib/types";
import { useLanguage } from "@/hooks/use-language";
import { format } from "date-fns";
import { mainDivisions } from "@/lib/divisions-data";
import { Button } from "../ui/button";
import { Printer, X } from "lucide-react";

type RecordDetailsModalProps = {
  record: DeathRecord | null;
  isOpen: boolean;
  onClose: () => void;
};

const getStatusVariant = (status: DeathRecord["status"]) => {
  switch (status) {
    case "Submitted":
      return "secondary";
    case "Reviewed":
      return "default";
    case "Printed":
      return "outline";
    default:
      return "default";
  }
};

const DetailItem = ({ label, value }: { label: string, value: React.ReactNode }) => (
    <div className="flex flex-col space-y-1">
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        <div className="text-base break-words">{value || 'N/A'}</div>
    </div>
);


export default function RecordDetailsModal({ record, isOpen, onClose }: RecordDetailsModalProps) {
  const { t } = useLanguage();
  
  const allGnDivisions = mainDivisions.flatMap(md => md.gnDivisions);
  const getDivisionName = (id: string) => {
    return allGnDivisions.find(d => d.id === id)?.name || id;
  }
  
  const handlePrint = () => {
    if (!record) return;

    const printWindow = window.open('', '_blank');
    if (printWindow) {
      const detailsHtml = `
        <div style="font-family: sans-serif; padding: 20px;">
          <div style="text-align: center; margin-bottom: 20px;">
            <h1 style="font-size: 20px; margin: 0;">Divisional Secretariat Kalmunai</h1>
            <h2 style="font-size: 18px; font-weight: normal; margin: 0;">Grama Niladhari [Death Reports]</h2>
          </div>
          
          <h3 style="font-size: 16px; color: #333; border-bottom: 1px solid #eee; padding-bottom: 5px; margin-top: 20px; margin-bottom: 10px;">Beneficiary Information</h3>
          <table style="width: 100%; border-collapse: collapse;">
            <tr><td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">${t('beneficiaryName')}</td><td style="padding: 8px; border: 1px solid #ddd;">${record.beneficiaryName}</td></tr>
            <tr><td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">${t('hhNumber')}</td><td style="padding: 8px; border: 1px solid #ddd;">${record.hhNumber}</td></tr>
            <tr><td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">${t('nic')}</td><td style="padding: 8px; border: 1px solid #ddd;">${record.nic}</td></tr>
            <tr><td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">${t('address')}</td><td style="padding: 8px; border: 1px solid #ddd;">${record.address}</td></tr>
            <tr><td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">${t('phase')}</td><td style="padding: 8px; border: 1px solid #ddd;">${record.phase}</td></tr>
            <tr><td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">${t('selectedCategory')}</td><td style="padding: 8px; border: 1px solid #ddd;">${record.selectedCategory}</td></tr>
            <tr><td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">${t('dateOfDeath')}</td><td style="padding: 8px; border: 1px solid #ddd;">${format(new Date(record.dateOfDeath), "PPP")}</td></tr>
            <tr><td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">${t('deathCertificateNumber')}</td><td style="padding: 8px; border: 1px solid #ddd;">${record.deathCertificateNumber || 'N/A'}</td></tr>
          </table>

          ${record.hasSuccessor ? `
            <h3 style="font-size: 16px; color: #333; border-bottom: 1px solid #eee; padding-bottom: 5px; margin-top: 20px; margin-bottom: 10px;">Successor Information</h3>
            <table style="width: 100%; border-collapse: collapse;">
              <tr><td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">${t('successorName')}</td><td style="padding: 8px; border: 1px solid #ddd;">${record.successorName}</td></tr>
              <tr><td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">${t('successorNic')}</td><td style="padding: 8px; border: 1px solid #ddd;">${record.successorNic}</td></tr>
              <tr><td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">${t('successorAddress')}</td><td style="padding: 8px; border: 1px solid #ddd;">${record.successorAddress}</td></tr>
              <tr><td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">${t('successorContact')}</td><td style="padding: 8px; border: 1px solid #ddd;">${record.successorContact}</td></tr>
              <tr><td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">${t('successorRelationship')}</td><td style="padding: 8px; border: 1px solid #ddd;">${record.successorRelationship}</td></tr>
            </table>
          ` : ''}

          <h3 style="font-size: 16px; color: #333; border-bottom: 1px solid #eee; padding-bottom: 5px; margin-top: 20px; margin-bottom: 10px;">Submission Details</h3>
          <table style="width: 100%; border-collapse: collapse;">
            <tr><td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">${t('division')}</td><td style="padding: 8px; border: 1px solid #ddd;">${getDivisionName(record.divisionId)}</td></tr>
            <tr><td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">${t('officer')}</td><td style="padding: 8px; border: 1px solid #ddd;">${record.officerName}</td></tr>
            <tr><td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">Submission Date</td><td style="padding: 8px; border: 1px solid #ddd;">${format(new Date(record.submissionDate), "PPP p")}</td></tr>
            <tr><td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">${t('status')}</td><td style="padding: 8px; border: 1px solid #ddd;">${record.status}</td></tr>
            ${record.remarks ? `<tr><td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">${t('remarks')}</td><td style="padding: 8px; border: 1px solid #ddd;">${record.remarks}</td></tr>` : ''}
          </table>
        </div>
      `;

      printWindow.document.write(`
        <html>
          <head><title>Print Record - ${record.beneficiaryName}</title></head>
          <body>${detailsHtml}</body>
          <script>
            window.onload = function() {
              window.print();
              window.onafterprint = function() { window.close(); }
            }
          </script>
        </html>
      `);
      printWindow.document.close();
    }
  };

  if (!record) {
    return null;
  }
  
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <div className="flex justify-between items-center">
            <div>
              <DialogTitle>Record Details</DialogTitle>
              <DialogDescription>
                Details for beneficiary: <span className="font-semibold">{record.beneficiaryName}</span>
              </DialogDescription>
            </div>
            <Button variant="outline" size="icon" onClick={handlePrint}>
              <Printer className="h-4 w-4" />
              <span className="sr-only">{t('print')}</span>
            </Button>
          </div>
        </DialogHeader>
        <div className="grid gap-6 py-4 max-h-[70vh] overflow-y-auto pr-4">
            {/* Beneficiary Info */}
            <div className="space-y-4">
                <h4 className="text-lg font-semibold">Beneficiary Information</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 border p-4 rounded-md">
                    <DetailItem label={t('beneficiaryName')} value={record.beneficiaryName} />
                    <DetailItem label={t('hhNumber')} value={record.hhNumber} />
                    <DetailItem label={t('nic')} value={record.nic} />
                    <DetailItem label={t('phase')} value={record.phase} />
                    <DetailItem label={t('selectedCategory')} value={record.selectedCategory} />
                    <DetailItem label={t('dateOfDeath')} value={format(new Date(record.dateOfDeath), "PPP")} />
                    <DetailItem label={t('deathCertificateNumber')} value={record.deathCertificateNumber} />
                    <div className="sm:col-span-2 lg:col-span-3">
                        <DetailItem label={t('address')} value={record.address} />
                    </div>
                </div>
            </div>

            {/* Successor Info */}
            {record.hasSuccessor && (
                 <div className="space-y-4">
                    <h4 className="text-lg font-semibold">Successor Information</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 border p-4 rounded-md">
                        <DetailItem label={t('successorName')} value={record.successorName} />
                        <DetailItem label={t('successorNic')} value={record.successorNic} />
                        <DetailItem label={t('successorContact')} value={record.successorContact} />
                        <DetailItem label={t('successorRelationship')} value={record.successorRelationship} />
                        <div className="sm:col-span-2 lg:col-span-3">
                             <DetailItem label={t('successorAddress')} value={record.successorAddress} />
                        </div>
                    </div>
                </div>
            )}

             {/* Submission Info */}
            <div className="space-y-4">
                <h4 className="text-lg font-semibold">Submission Details</h4>
                 <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 border p-4 rounded-md">
                    <DetailItem label={t('division')} value={getDivisionName(record.divisionId)} />
                    <DetailItem label={t('officer')} value={record.officerName} />
                    <DetailItem label="Submission Date" value={format(new Date(record.submissionDate), "PPP p")} />
                    <DetailItem label={t('status')} value={<Badge variant={getStatusVariant(record.status)}>{t(record.status.toLowerCase() as any)}</Badge>} />
                    {record.remarks && (
                        <div className="sm:col-span-2 lg:col-span-3">
                             <DetailItem label={t('remarks')} value={record.remarks} />
                        </div>
                    )}
                 </div>
            </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
