"use client";

import RecordsList from "@/components/records/records-list";
import { useFirestore, useCollection } from "@/firebase";
import { collection } from "firebase/firestore";
import { useMemo } from "react";

export default function RecordsPage() {
  const firestore = useFirestore();
  
  const recordsQuery = useMemo(() => collection(firestore, 'death_registrations'), [firestore]);
  const divisionsQuery = useMemo(() => collection(firestore, 'gn_divisions'), [firestore]);
  const officersQuery = useMemo(() => collection(firestore, 'officers'), [firestore]);

  const { data: records, isLoading: recordsLoading } = useCollection<any>(recordsQuery);
  const { data: divisions, isLoading: divisionsLoading } = useCollection<any>(divisionsQuery);
  const { data: officers, isLoading: officersLoading } = useCollection<any>(officersQuery);

  if (recordsLoading || divisionsLoading || officersLoading) {
    return <div>Loading...</div>
  }
  
  return (
    <div className="flex flex-col gap-8">
      <RecordsList 
        initialRecords={records || []}
        divisions={divisions || []}
        officers={officers || []}
      />
    </div>
  );
}
