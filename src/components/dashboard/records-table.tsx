
"use client";

import { useLanguage } from '@/hooks/use-language';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { DeathRecord } from '@/lib/types';
import { useState } from 'react';
import { format } from 'date-fns';
import { mainDivisions } from '@/lib/divisions-data';
import RecordDetailsModal from '../records/record-details-modal';

type RecordsTableProps = {
  records: DeathRecord[];
};

const getStatusVariant = (status: DeathRecord['status']) => {
  switch (status) {
    case 'Submitted':
      return 'secondary';
    case 'Reviewed':
      return 'default';
    case 'Printed':
      return 'outline';
    default:
      return 'default';
  }
};

export default function RecordsTable({ records }: RecordsTableProps) {
  const { t } = useLanguage();
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedRecord, setSelectedRecord] = useState<DeathRecord | null>(null);
  const recordsPerPage = 5;

  const paginatedRecords = records.slice(
    (currentPage - 1) * recordsPerPage,
    currentPage * recordsPerPage
  );
  const totalPages = Math.ceil(records.length / recordsPerPage);

 const getDivisionName = (id: string) => {
    const allGnDivisions = mainDivisions.flatMap(md => md.gnDivisions);
    return allGnDivisions.find(d => d.id === id)?.name || id;
  }
  
  const handleViewClick = (record: DeathRecord) => {
    setSelectedRecord(record);
  };

  const handleCloseModal = () => {
    setSelectedRecord(null);
  };

  return (
    <>
    <Card>
      <CardHeader>
        <CardTitle>{t('recentSubmissions')}</CardTitle>
        <CardDescription>{t('overview')}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t('deceasedName')}</TableHead>
                <TableHead className="hidden sm:table-cell">{t('division')}</TableHead>
                <TableHead className="hidden lg:table-cell">{t('dateOfDeath')}</TableHead>
                <TableHead>{t('status')}</TableHead>
                <TableHead className="text-right"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {records.length > 0 ? (
                paginatedRecords.map((record) => (
                  <TableRow key={record.id}>
                    <TableCell className="font-medium">{record.beneficiaryName}</TableCell>
                    <TableCell className="hidden sm:table-cell">{getDivisionName(record.divisionId)}</TableCell>
                    <TableCell className="hidden lg:table-cell">{format(new Date(record.dateOfDeath), 'dd MMM yyyy')}</TableCell>
                    <TableCell>
                      <Badge variant={getStatusVariant(record.status)}>{t(record.status.toLowerCase() as any)}</Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="sm" onClick={() => handleViewClick(record)}>
                        {t('view')}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} className="text-center h-24">
                    {t('noResults')}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
      {totalPages > 1 && (
        <CardFooter className="flex justify-between items-center">
            <span className="text-sm text-muted-foreground">
              {t('page')} {currentPage} {t('of')} {totalPages}
            </span>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
            >
              {t('previous')}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
            >
              {t('next')}
            </Button>
          </div>
        </CardFooter>
      )}
    </Card>
    <RecordDetailsModal
        isOpen={!!selectedRecord}
        onClose={handleCloseModal}
        record={selectedRecord}
      />
    </>
  );
}
