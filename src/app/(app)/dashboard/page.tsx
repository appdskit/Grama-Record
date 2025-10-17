"use client";

import { useState, useEffect } from 'react';
import type { DateRange } from 'react-day-picker';
import { format, subDays } from 'date-fns';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';

import type { DeathRecord } from '@/lib/types';
import { useLanguage } from '@/hooks/use-language';
import StatsCards from '@/components/dashboard/stats-cards';
import DivisionChart from '@/components/dashboard/division-chart';
import RecordsTable from '@/components/dashboard/records-table';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar as CalendarIcon } from 'lucide-react';
import { Calendar } from '@/components/ui/calendar';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export default function DashboardPage() {
  const { t } = useLanguage();
  const firestore = useFirestore();

  const [divisionFilter, setDivisionFilter] = useState<string>('all');
  const [officerFilter, setOfficerFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [dateRange, setDateRange] = useState<DateRange | undefined>({
    from: subDays(new Date(), 30),
    to: new Date(),
  });

  const recordsQuery = useMemoFirebase(() => firestore ? collection(firestore, 'death_registrations') : null, [firestore]);
  const divisionsQuery = useMemoFirebase(() => firestore ? collection(firestore, 'gn_divisions') : null, [firestore]);
  const officersQuery = useMemoFirebase(() => firestore ? collection(firestore, 'officers') : null, [firestore]);

  const { data: records, isLoading: recordsLoading } = useCollection<any>(recordsQuery);
  const { data: divisions, isLoading: divisionsLoading } = useCollection<any>(divisionsQuery);
  const { data: officers, isLoading: officersLoading } = useCollection<any>(officersQuery);


  const filteredRecords = useMemoFirebase(() => {
    if (!records) return [];
    return records.filter((record) => {
      const recordDate = new Date(record.dateOfDeath);
      const isAfterFrom = dateRange?.from ? recordDate >= dateRange.from : true;
      const isBeforeTo = dateRange?.to ? recordDate <= dateRange.to : true;
      const inDateRange = isAfterFrom && isBeforeTo;

      const matchesDivision = divisionFilter === 'all' || record.divisionId === divisionFilter;
      const matchesOfficer = officerFilter === 'all' || record.officerId === officerFilter;
      const matchesStatus = statusFilter === 'all' || record.status === statusFilter;
      
      return inDateRange && matchesDivision && matchesOfficer && matchesStatus;
    });
  }, [records, divisionFilter, officerFilter, statusFilter, dateRange]);

  const stats = useMemoFirebase(() => {
    if (!records) return { total: 0, submitted: 0, reviewed: 0, printed: 0 };
    const total = records.length;
    const reviewed = filteredRecords.filter((r) => r.status === 'Reviewed').length;
    const printed = filteredRecords.filter((r) => r.status === 'Printed').length;
    const submitted = filteredRecords.filter((r) => r.status === 'Submitted').length;
    return { total, submitted, reviewed, printed };
  }, [records, filteredRecords]);

  if (recordsLoading || divisionsLoading || officersLoading) {
    return <div>Loading...</div>
  }

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">{t('dashboard')}</h1>
        <p className="text-muted-foreground">{t('overview')}</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t('filter')}</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
          <Select value={divisionFilter} onValueChange={setDivisionFilter}>
            <SelectTrigger>
              <SelectValue placeholder={t('division')} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t('allDivisions')}</SelectItem>
              {divisions?.map((div) => (
                <SelectItem key={div.id} value={div.id}>
                  {div.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={officerFilter} onValueChange={setOfficerFilter}>
            <SelectTrigger>
              <SelectValue placeholder={t('officer')} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t('allOfficers')}</SelectItem>
              {officers?.map((off) => (
                <SelectItem key={off.id} value={off.id}>
                  {off.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger>
              <SelectValue placeholder={t('status')} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t('allStatuses')}</SelectItem>
              <SelectItem value="Submitted">{t('recordsSubmitted')}</SelectItem>
              <SelectItem value="Reviewed">{t('reviewed')}</SelectItem>
              <SelectItem value="Printed">{t('printed')}</SelectItem>
            </SelectContent>
          </Select>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant={'outline'}
                className="w-full justify-start text-left font-normal"
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {dateRange?.from ? (
                  dateRange.to ? (
                    <>
                      {format(dateRange.from, 'LLL dd, y')} -{' '}
                      {format(dateRange.to, 'LLL dd, y')}
                    </>
                  ) : (
                    format(dateRange.from, 'LLL dd, y')
                  )
                ) : (
                  <span>{t('dateOfDeath')}</span>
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
        </CardContent>
      </Card>

      <StatsCards stats={stats} />
      
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <RecordsTable records={filteredRecords.slice(0, 5)} divisions={divisions || []} />
        </div>
        <DivisionChart records={filteredRecords} divisions={divisions || []} />
      </div>
    </div>
  );
}
