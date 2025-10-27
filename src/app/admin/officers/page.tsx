
"use client";

import { useMemo, useState, useEffect } from "react";
import { useFirestore, useCollection, useUser, useMemoFirebase } from "@/firebase";
import { collection } from "firebase/firestore";
import type { Officer } from "@/lib/types";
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
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { mainDivisions } from "@/lib/divisions-data";
import { Search } from "lucide-react";
import { useRouter } from "next/navigation";

export default function OfficersPage() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const firestore = useFirestore();
  const [isAdmin, setIsAdmin] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [mainDivisionFilter, setMainDivisionFilter] = useState("all");
  const [gnDivisionFilter, setGnDivisionFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const recordsPerPage = 10;
  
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

  const officersQuery = useMemoFirebase(() => (firestore && isAdmin) ? collection(firestore, 'officers') : null, [firestore, isAdmin]);
  const { data: officers, isLoading: officersLoading } = useCollection<Officer>(officersQuery);

  const availableGnDivisions = useMemo(() => {
    if (mainDivisionFilter === 'all') return [];
    return mainDivisions.find(m => m.id === mainDivisionFilter)?.gnDivisions || [];
  }, [mainDivisionFilter]);

  const filteredOfficers = useMemo(() => {
    if (!officers) return [];
    return officers.filter((officer) => {
      const searchMatch =
        searchTerm === "" ||
        (officer.name && officer.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (officer.email && officer.email.toLowerCase().includes(searchTerm.toLowerCase()));

      const gnDivisionMatch = gnDivisionFilter === 'all' || officer.gnDivisionId === gnDivisionFilter;
      const mainDivisionMatch = mainDivisionFilter === 'all' || officer.mainDivisionId === mainDivisionFilter;

      return searchMatch && mainDivisionMatch && gnDivisionMatch;
    });
  }, [searchTerm, mainDivisionFilter, gnDivisionFilter, officers]);
  
  const handleMainDivisionChange = (value: string) => {
    setMainDivisionFilter(value);
    setGnDivisionFilter("all");
  };

  const totalPages = Math.ceil((filteredOfficers?.length || 0) / recordsPerPage);
  const paginatedOfficers = filteredOfficers.slice(
    (currentPage - 1) * recordsPerPage,
    currentPage * recordsPerPage
  );

  const getDivisionName = (id: string, type: 'main' | 'gn') => {
    if (!id) return 'N/A';
    if (type === 'main') {
      return mainDivisions.find(d => d.id === id)?.name || id;
    }
    // Find the main division that contains this gn division
    const mainDiv = mainDivisions.find(d => d.gnDivisions.some(gn => gn.id === id));
    // Then find the gn division name within that main division
    return mainDiv?.gnDivisions.find(gn => gn.id === id)?.name || id;
  };

  if (isUserLoading || (isAdmin && officersLoading)) {
    return <div className="flex h-screen items-center justify-center"><div>Loading officers...</div></div>;
  }

  if (!isAdmin) {
    return null;
  }
  
  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold tracking-tight">Grama Niladhari Officers</h1>
      
      <Card>
        <CardHeader>
          <CardTitle>Filters</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="lg:col-span-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                placeholder="Search by name or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
          <Select value={mainDivisionFilter} onValueChange={handleMainDivisionChange}>
            <SelectTrigger>
              <SelectValue placeholder="Filter by Main Division" />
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
              <SelectValue placeholder="Filter by GN Division" />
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
        </CardContent>
      </Card>
      
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead className="hidden sm:table-cell">Email</TableHead>
                  <TableHead className="hidden md:table-cell">Mobile</TableHead>
                  <TableHead>Main Division</TableHead>
                  <TableHead>GN Division</TableHead>
                  <TableHead>Acting Division</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedOfficers.length > 0 ? (
                  paginatedOfficers.map((officer) => (
                    <TableRow key={officer.id}>
                      <TableCell className="font-medium">{officer.name}</TableCell>
                      <TableCell className="hidden sm:table-cell">{officer.email}</TableCell>
                      <TableCell className="hidden md:table-cell">{officer.mobile}</TableCell>
                      <TableCell>{getDivisionName(officer.mainDivisionId, 'main')}</TableCell>
                      <TableCell>{getDivisionName(officer.gnDivisionId, 'gn')}</TableCell>
                      <TableCell>{officer.actingGnDivisionId ? getDivisionName(officer.actingGnDivisionId, 'gn') : 'N/A'}</TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={6} className="h-24 text-center">
                      No officers found.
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
              Page {currentPage} of {totalPages}
            </span>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
              >
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
              >
                Next
              </Button>
            </div>
          </CardFooter>
        )}
      </Card>
    </div>
  );
}
