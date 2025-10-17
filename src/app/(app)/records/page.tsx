import RecordsList from "@/components/records/records-list";
import { records, divisions, officers } from "@/lib/data";

export default function RecordsPage() {
  // In a real app, this would be an API call
  const allRecords = records;
  const allDivisions = divisions;
  const allOfficers = officers;
  
  return (
    <div className="flex flex-col gap-8">
      <RecordsList 
        initialRecords={allRecords}
        divisions={allDivisions}
        officers={allOfficers}
      />
    </div>
  );
}
