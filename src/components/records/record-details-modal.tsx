
"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogClose } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import type { DeathRecord } from "@/lib/types";
import { useLanguage } from "@/hooks/use-language";
import { format } from "date-fns";
import { mainDivisions } from "@/lib/divisions-data";
import { Button } from "../ui/button";
import { X } from "lucide-react";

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

  if (!record) {
    return null;
  }
  
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>Record Details</DialogTitle>
          <DialogDescription>
            Details for beneficiary: <span className="font-semibold">{record.beneficiaryName}</span>
          </DialogDescription>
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

    