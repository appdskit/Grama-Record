
"use client";

import RecordsList from "@/components/records/records-list";
import { useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { collection } from "firebase/firestore";

export default function RecordsPage() {
  const firestore = useFirestore();
  
  const recordsQuery = useMemoFirebase(() => firestore ? collection(firestore, 'death_registrations') : null, [firestore]);
  const officersQuery = useMemoFirebase(() => firestore ? collection(firestore, 'officers') : null, [firestore]);

  const { data: records, isLoading: recordsLoading } = useCollection<any>(recordsQuery);
  const { data: officers, isLoading: officersLoading } = useCollection<any>(officersQuery);

  if (recordsLoading || officersLoading) {
    return <div>Loading...</div>
  }
  
  return (
    <div className="flex flex-col gap-8">
      <RecordsList 
        initialRecords={records || []}
        officers={officers || []}
        isHistoryView={false}
      />
    </div>
  );
}
