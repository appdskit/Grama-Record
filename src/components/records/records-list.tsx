
"use client";

import { useMemo, useState } from "react";
import type { DateRange } from "react-day-picker";
import { format } from "date-fns";
import { useLanguage } from "@/hooks/use-language";
import type { DeathRecord, Officer } from "@/lib/types";
import { mainDivisions } from "@/lib/divisions-data";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { CalendarIcon, Search, Printer } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import RecordDetailsModal from "./record-details-modal";
import { SelectGroup, SelectLabel } from "../ui/select";

type RecordsListProps = {
  initialRecords: DeathRecord[];
  officers: Officer[];
  isHistoryView: boolean;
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

export default function RecordsList({ initialRecords, officers, isHistoryView }: RecordsListProps) {
  const { t } = useLanguage();
  const [searchTerm, setSearchTerm] = useState("");
  const [mainDivisionFilter, setMainDivisionFilter] = useState("all");
  const [gnDivisionFilter, setGnDivisionFilter] = useState("all");
  const [officerFilter, setOfficerFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [phaseFilter, setPhaseFilter] = useState("all");
  const [dateRange, setDateRange] = useState<DateRange | undefined>();
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedRecord, setSelectedRecord] = useState<DeathRecord | null>(null);
  const recordsPerPage = 10;

  const allGnDivisions = mainDivisions.flatMap(md => md.gnDivisions);
  const getDivisionName = (id: string) => {
    return allGnDivisions.find(d => d.id === id)?.name || id;
  }
  
  const availableGnDivisions = useMemo(() => {
    if (mainDivisionFilter === 'all') return [];
    return mainDivisions.find(m => m.id === mainDivisionFilter)?.gnDivisions || [];
  }, [mainDivisionFilter]);

  const filteredRecords = useMemo(() => {
    return initialRecords.filter((record) => {
      const searchMatch =
        searchTerm === "" ||
        record.beneficiaryName.toLowerCase().includes(searchTerm.toLowerCase());

      const recordDate = new Date(record.dateOfDeath);
      const isAfterFrom = dateRange?.from ? recordDate >= dateRange.from : true;
      const isBeforeTo = dateRange?.to ? recordDate <= dateRange.to : true;
      const inDateRange = isAfterFrom && isBeforeTo;

      const gnDivisionMatch = gnDivisionFilter === "all" || record.divisionId === gnDivisionFilter;

      const mainDivisionMatch = mainDivisionFilter === 'all' 
        || mainDivisions.find(m => m.id === mainDivisionFilter)?.gnDivisions.some(gn => gn.id === record.divisionId);

      const matchesDivision = mainDivisionMatch && gnDivisionMatch;
        
      const matchesOfficer = officerFilter === "all" || record.officerId === officerFilter;
      const matchesStatus = statusFilter === "all" || record.status === statusFilter;
      const matchesPhase = phaseFilter === "all" || record.phase === phaseFilter;

      return searchMatch && inDateRange && matchesDivision && matchesOfficer && matchesStatus && matchesPhase;
    });
  }, [searchTerm, dateRange, mainDivisionFilter, gnDivisionFilter, officerFilter, statusFilter, phaseFilter, initialRecords]);
  
  const totalPages = Math.ceil(filteredRecords.length / recordsPerPage);
  const paginatedRecords = filteredRecords.slice(
    (currentPage - 1) * recordsPerPage,
    currentPage * recordsPerPage
  );
  
  const handleBulkPrint = () => {
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      const tableHtml = `
        <html>
          <head>
            <title>Print Records</title>
            <style>
              body { font-family: sans-serif; }
              table { width: 100%; border-collapse: collapse; }
              th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
              th { background-color: #f2f2f2; }
              @media print {
                body { -webkit-print-color-adjust: exact; }
              }
            </style>
          </head>
          <body>
            <h1>Filtered Records</h1>
            <table>
              <thead>
                <tr>
                  <th>${t('deceasedName')}</th>
                  <th>${t('division')}</th>
                  <th>${t('officer')}</th>
                  <th>${t('dateOfDeath')}</th>
                  <th>${t('status')}</th>
                </tr>
              </thead>
              <tbody>
                ${filteredRecords.map(record => `
                  <tr>
                    <td>${record.beneficiaryName}</td>
                    <td>${getDivisionName(record.divisionId)}</td>
                    <td>${record.officerName}</td>
                    <td>${format(new Date(record.dateOfDeath), "dd MMM yyyy")}</td>
                    <td>${record.status}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
            <script>
              window.onload = function() {
                window.print();
                window.onafterprint = function() {
                  window.close();
                }
              }
            </script>
          </body>
        </html>
      `;
      printWindow.document.write(tableHtml);
      printWindow.document.close();
    }
  }
  
  const handleViewClick = (record: DeathRecord) => {
    setSelectedRecord(record);
  };

  const handleCloseModal = () => {
    setSelectedRecord(null);
  };
  
  const handleMainDivisionChange = (value: string) => {
    setMainDivisionFilter(value);
    setGnDivisionFilter("all");
  };

  return (
    <div className="space-y-8">
       <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-3xl font-bold tracking-tight">
          {isHistoryView ? "Submission History" : t("searchRecords")}
        </h1>
        <Button onClick={handleBulkPrint} className="w-full sm:w-auto" disabled={filteredRecords.length === 0}>
          <Printer className="mr-2 h-4 w-4" />
          Bulk Print
        </Button>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>{t("filter")}</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          <div className="sm:col-span-2 lg:col-span-4 xl:col-span-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                placeholder={t("searchByName")}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
          {!isHistoryView && (
            <>
              <Select value={mainDivisionFilter} onValueChange={handleMainDivisionChange}>
                <SelectTrigger>
                  <SelectValue placeholder="Main Division" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Main Divisions</SelectItem>
                  {mainDivisions.map((div) => (
                    <SelectItem key={div.id} value={div.id}>
                      {div.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={gnDivisionFilter} onValueChange={setGnDivisionFilter} disabled={mainDivisionFilter === 'all'}>
                <SelectTrigger>
                  <SelectValue placeholder="GN Division" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All GN Divisions</SelectItem>
                  {availableGnDivisions.map((div) => (
                    <SelectItem key={div.id} value={div.id}>
                      {div.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            <Select value={officerFilter} onValueChange={setOfficerFilter}>
                <SelectTrigger>
                <SelectValue placeholder={t("officer")} />
                </SelectTrigger>
                <SelectContent>
                <SelectItem value="all">{t("allOfficers")}</SelectItem>
                {officers.map((off) => (
                    <SelectItem key={off.id} value={off.id}>
                    {off.name}
                    </SelectItem>
                ))}
                </SelectContent>
            </Select>
            </>
          )}
          <Select value={phaseFilter} onValueChange={setPhaseFilter}>
            <SelectTrigger>
              <SelectValue placeholder={t("phase")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Phases</SelectItem>
              <SelectItem value="Phase 1">{t("phase1")}</SelectItem>
              <SelectItem value="Phase 2">{t("phase2")}</SelectItem>
            </SelectContent>
          </Select>
          <Popover>
            <PopoverTrigger asChild>
              <Button variant={"outline"} className="w-full justify-start text-left font-normal">
                <CalendarIcon className="mr-2 h-4 w-4" />
                {dateRange?.from ? (
                  dateRange.to ? (
                    <>
                      {format(dateRange.from, "LLL dd, y")} - {format(dateRange.to, "LLL dd, y")}
                    </>
                  ) : (
                    format(dateRange.from, "LLL dd, y")
                  )
                ) : (
                  <span>{t("dateOfDeath")}</span>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                initialFocus
                mode="range"
                defaultMonth={dateRange?.from}
                selected={dateRange}
                onSelect={setDateRange}
                numberOfMonths={2}
              />
            </PopoverContent>
          </Popover>
           <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger>
              <SelectValue placeholder={t('status')} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t('allStatuses')}</SelectItem>
              <SelectItem value="Submitted">Submitted</SelectItem>
              <SelectItem value="Reviewed">Reviewed</SelectItem>
              <SelectItem value="Printed">Printed</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("deceasedName")}</TableHead>
                  <TableHead className="hidden md:table-cell">{t("division")}</TableHead>
                  {!isHistoryView && <TableHead className="hidden lg:table-cell">{t("officer")}</TableHead>}
                  <TableHead className="hidden sm:table-cell">{t("dateOfDeath")}</TableHead>
                  <TableHead>{t("status")}</TableHead>
                  <TableHead className="text-right"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedRecords.length > 0 ? (
                  paginatedRecords.map((record) => (
                    <TableRow key={record.id}>
                      <TableCell className="font-medium">{record.beneficiaryName}</TableCell>
                      <TableCell className="hidden md:table-cell">{getDivisionName(record.divisionId)}</TableCell>
                      {!isHistoryView && <TableCell className="hidden lg:table-cell">{record.officerName}</TableCell>}
                      <TableCell className="hidden sm:table-cell">{format(new Date(record.dateOfDeath), "dd MMM yyyy")}</TableCell>
                      <TableCell>
                        <Badge variant={getStatusVariant(record.status)}>{t(record.status.toLowerCase() as any)}</Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="sm" onClick={() => handleViewClick(record)}>
                          {t("view")}
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={6} className="h-24 text-center">
                      {t("noResults")}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
        {totalPages > 1 && (
        <CardFooter className="flex justify-between items-center border-t pt-4">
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
    </div>
  );
}
