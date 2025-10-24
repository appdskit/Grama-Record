"use client";

import RecordsList from "@/components/records/records-list";
import { useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { collection } from "firebase/firestore";

export default function RecordsPage() {
  const firestore = useFirestore();
  
  const recordsQuery = useMemoFirebase(() => firestore ? collection(firestore, 'death_registrations') : null, [firestore]);
  const divisionsQuery = useMemoFirebase(() => firestore ? collection(firestore, 'gn_divisions') : null, [firestore]);

  const { data: records, isLoading: recordsLoading } = useCollection<any>(recordsQuery);
  const { data: divisions, isLoading: divisionsLoading } = useCollection<any>(divisionsQuery);

  if (recordsLoading || divisionsLoading) {
    return <div>Loading...</div>
  }
  
  return (
    <div className="flex flex-col gap-8">
      <RecordsList 
        initialRecords={records || []}
        divisions={divisions || []}
        officers={[]}
        isHistoryView={false}
      />
    </div>
  );
}
