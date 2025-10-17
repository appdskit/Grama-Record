"use client";

import { useFirestore, useUser, useDoc, useCollection, useMemoFirebase } from "@/firebase";
import { doc, collection, query, where } from "firebase/firestore";
import type { Officer } from "@/lib/types";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FilePlus, User as UserIcon, History } from "lucide-react";
import OfficerProfile from "@/components/dashboard/officer-profile";
import DeathRegistrationForm from "@/components/forms/death-registration-form";
import RecordsList from "@/components/records/records-list";
import { useLanguage } from "@/hooks/use-language";

export default function DashboardPage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const { t } = useLanguage();

  const officerDocRef = useMemoFirebase(() => (user ? doc(firestore, 'officers', user.uid) : null), [firestore, user]);
  const { data: officer, isLoading: officerLoading } = useDoc<Officer>(officerDocRef);

  const recordsQuery = useMemoFirebase(() => 
    officer ? query(collection(firestore, 'death_registrations'), where('officerId', '==', officer.id)) : null,
    [firestore, officer]
  );
  
  const divisionsQuery = useMemoFirebase(() => firestore ? collection(firestore, 'gn_divisions') : null, [firestore]);
  const officersQuery = useMemoFirebase(() => firestore ? collection(firestore, 'officers') : null, [firestore]);
  
  const { data: records, isLoading: recordsLoading } = useCollection<any>(recordsQuery);
  const { data: divisions, isLoading: divisionsLoading } = useCollection<any>(divisionsQuery);
  const { data: officers, isLoading: officersLoading } = useCollection<any>(officersQuery);


  if (isUserLoading || officerLoading || recordsLoading || divisionsLoading || officersLoading) {
    return <div>Loading...</div>;
  }
  
  if (!officer) {
    return <div>Officer data not found. Please contact an administrator.</div>
  }

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">{officer.name}</h1>
        <p className="text-muted-foreground">{t('dashboard')}</p>
      </div>

      <Tabs defaultValue="profile" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="profile">
            <UserIcon className="mr-2 h-4 w-4" />
            Profile
          </TabsTrigger>
          <TabsTrigger value="new-registration">
             <FilePlus className="mr-2 h-4 w-4" />
            New Registration
          </TabsTrigger>
          <TabsTrigger value="history">
            <History className="mr-2 h-4 w-4" />
            Submission History
          </TabsTrigger>
        </TabsList>
        <TabsContent value="profile">
          <OfficerProfile officer={officer} />
        </TabsContent>
        <TabsContent value="new-registration">
          <Card>
            <CardHeader>
              <CardTitle>{t("newRegistration")}</CardTitle>
              <CardDescription>{t("submitPrompt")}</CardDescription>
            </CardHeader>
            <CardContent>
              <DeathRegistrationForm officer={officer} />
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="history">
            <RecordsList 
                initialRecords={records || []}
                divisions={divisions || []}
                officers={officers || []}
                isHistoryView={true}
            />
        </TabsContent>
      </Tabs>
    </div>
  );
}
