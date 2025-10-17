"use client";

import DeathRegistrationForm from "@/components/forms/death-registration-form";
import { useDoc, useFirestore, useUser, useMemoFirebase } from "@/firebase";
import { doc } from "firebase/firestore";
import type { Officer } from "@/lib/types";

export default function RegisterPage() {
    const { user, isUserLoading } = useUser();
    const firestore = useFirestore();

    const officerDocRef = useMemoFirebase(() => (user ? doc(firestore, 'officers', user.uid) : null), [firestore, user]);
    const { data: officer, isLoading: officerLoading } = useDoc<Officer>(officerDocRef);

    if (isUserLoading || officerLoading) {
        return <div>Loading...</div>
    }

    if (!officer) {
        return <div>Could not load officer data.</div>
    }

  return (
    <div className="mx-auto max-w-4xl">
      <DeathRegistrationform officer={officer} />
    </div>
  );
}
