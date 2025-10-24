
"use client";

import { useMemo, useState, useEffect } from 'react';
import type { DateRange } from 'react-day-picker';
import { format, subDays } from 'date-fns';
import { useFirestore, useCollection, useUser, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';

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
import { useRouter } from 'next/navigation';


export default function AdminDashboardPage() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const firestore = useFirestore();

  const [isAdmin, setIsAdmin] = useState(false);
  const [divisionFilter, setDivisionFilter] = useState<string>('all');
  const [officerFilter, setOfficerFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [dateRange, setDateRange] = useState<DateRange | undefined>({
    from: subDays(new Date(), 30),
    to: new Date(),
  });
  
  useEffect(() => {
    if (!isUserLoading) {
      const isAdminUser = user?.email === "aswesumakalmunai@gmail.com";
      if (!isAdminUser) {
        router.push('/login');
      } else {
        setIsAdmin(true);
      }
    }
  }, [user, isUserLoading, router]);

  const recordsQuery = useMemoFirebase(() => (firestore && isAdmin) ? collection(firestore, 'death_registrations') : null, [firestore, isAdmin]);
  const divisionsQuery = useMemoFirebase(() => (firestore && isAdmin) ? collection(firestore, 'gn_divisions') : null, [firestore, isAdmin]);
  const officersQuery = useMemoFirebase(() => (firestore && isAdmin) ? collection(firestore, 'officers') : null, [firestore, isAdmin]);

  const { data: records, isLoading: recordsLoading } = useCollection<any>(recordsQuery);
  const { data: divisions, isLoading: divisionsLoading } = useCollection<any>(divisionsQuery);
  const { data: officers, isLoading: officersLoading } = useCollection<any>(officersQuery);

  const filteredRecords = useMemo(() => {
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

  const stats = useMemo(() => {
    if (!records) return { total: 0, submitted: 0, reviewed: 0, printed: 0 };
    const total = records.length;
    const reviewed = filteredRecords.filter((r) => r.status === 'Reviewed').length;
    const printed = filteredRecords.filter((r) => r.status === 'Printed').length;
    const submitted = filteredRecords.filter((r) => r.status === 'Submitted').length;
    return { total, submitted, reviewed, printed };
  }, [records, filteredRecords]);

  if (isUserLoading || (isAdmin && (recordsLoading || divisionsLoading || officersLoading))) {
    return <div className="flex h-screen items-center justify-center"><div>Loading...</div></div>;
  }
  
  if (!isAdmin) {
    return null;
  }

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>
        <p className="text-muted-foreground">Overview of all activities</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Filter</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5">
          <Select value={divisionFilter} onValueChange={setDivisionFilter}>
            <SelectTrigger>
              <SelectValue placeholder="Division" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Divisions</SelectItem>
              {divisions?.map((div) => (
                <SelectItem key={div.id} value={div.id}>
                  {div.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={officerFilter} onValueChange={setOfficerFilter}>
            <SelectTrigger>
              <SelectValue placeholder="Officer" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Officers</SelectItem>
              {officers?.map((off) => (
                <SelectItem key={off.id} value={off.id}>
                  {off.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger>
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="Submitted">Submitted</SelectItem>
              <SelectItem value="Reviewed">Reviewed</SelectItem>
              <SelectItem value="Printed">Printed</SelectItem>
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
                  <span>Date of Death</span>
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
          <RecordsTable records={filteredRecords.slice(0, 5)} />
        </div>
        <DivisionChart records={filteredRecords} />
      </div>
    </div>
  );
}
