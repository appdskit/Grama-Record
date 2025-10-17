"use client";

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useFirestore } from '@/firebase';
import { doc, updateDoc } from 'firebase/firestore';
import type { Officer } from '@/lib/types';
import { mainDivisions } from '@/lib/divisions-data';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Info, Trash2 } from "lucide-react";

type OfficerProfileProps = {
  officer: Officer;
};

const formSchema = z.object({
  actingGnDivisionId: z.string().min(1, 'Please select a division.'),
});

export default function OfficerProfile({ officer }: OfficerProfileProps) {
  const firestore = useFirestore();
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      actingGnDivisionId: '',
    },
  });

  const getDivisionName = (id: string | undefined | null, type: 'main' | 'gn') => {
    if (!id) return 'N/A';
    if (type === 'main') {
      return mainDivisions.find((d) => d.id === id)?.name || id;
    }
    const mainDiv = mainDivisions.find((d) => d.gnDivisions.some((gn) => gn.id === id));
    return mainDiv?.gnDivisions.find((gn) => gn.id === id)?.name || id;
  };
  
  const availableDivisions = mainDivisions.flatMap(m => m.gnDivisions).filter(gn => gn.id !== officer.gnDivisionId && gn.id !== officer.actingGnDivisionId);


  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    const officerRef = doc(firestore, 'officers', officer.id);
    try {
      await updateDoc(officerRef, {
        actingGnDivisionId: values.actingGnDivisionId,
      });
      toast({
        title: 'Success',
        description: 'Acting division has been updated.',
      });
      setIsEditing(false);
      form.reset();
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: `Could not update acting division: ${error.message}`,
      });
    }
  };

  const handleRemoveActingDivision = async () => {
    if (!officer.actingGnDivisionId) return;

    const officerRef = doc(firestore, 'officers', officer.id);
    try {
      await updateDoc(officerRef, {
        actingGnDivisionId: null,
      });
      toast({
        title: 'Success',
        description: 'Acting division has been removed.',
      });
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: `Could not remove acting division: ${error.message}`,
      });
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Officer Profile</CardTitle>
        <CardDescription>Your personal and assigned divisional information.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div className="space-y-1">
            <p className="font-medium">Name</p>
            <p className="text-muted-foreground break-words">{officer.name}</p>
          </div>
          <div className="space-y-1">
            <p className="font-medium">Email</p>
            <p className="text-muted-foreground break-words">{officer.email}</p>
          </div>
          <div className="space-y-1">
            <p className="font-medium">Mobile</p>
            <p className="text-muted-foreground break-words">{officer.mobile}</p>
          </div>
          <div className="space-y-1">
            <p className="font-medium">Main Division</p>
            <p className="text-muted-foreground break-words">{getDivisionName(officer.mainDivisionId, 'main')}</p>
          </div>
          <div className="space-y-1">
            <p className="font-medium">Own GN Division</p>
            <p className="text-muted-foreground break-words">{getDivisionName(officer.gnDivisionId, 'gn')}</p>
          </div>
          <div className="space-y-1">
            <p className="font-medium">Acting GN Division</p>
            <p className="text-muted-foreground break-words">{getDivisionName(officer.actingGnDivisionId, 'gn')}</p>
          </div>
        </div>
        
        <Alert>
          <Info className="h-4 w-4" />
          <AlertTitle>Manage Acting Division</AlertTitle>
          <AlertDescription>
            {officer.actingGnDivisionId
              ? "You currently have an acting division. You can remove it or replace it with a new one."
              : "You can assign yourself an acting division if needed. This will allow you to submit registrations for that division."}
          </AlertDescription>
        </Alert>

        {isEditing && (
           <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4 border-t">
              <FormField
                control={form.control}
                name="actingGnDivisionId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Select New Acting Division</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a division" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {availableDivisions.map((div) => (
                           <SelectItem key={div.id} value={div.id}>
                            {div.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="flex flex-col sm:flex-row gap-2">
                <Button type="submit">Save Acting Division</Button>
                <Button variant="outline" onClick={() => setIsEditing(false)}>Cancel</Button>
              </div>
            </form>
          </Form>
        )}
        
        {!isEditing && (
            <div className="flex flex-col sm:flex-row gap-2 pt-4 border-t">
                <Button onClick={() => setIsEditing(true)}>
                    {officer.actingGnDivisionId ? 'Change Acting Division' : 'Add Acting Division'}
                </Button>
                {officer.actingGnDivisionId && (
                    <Button variant="destructive" onClick={handleRemoveActingDivision}>
                        <Trash2 className="mr-2 h-4 w-4" /> Remove Acting Division
                    </Button>
                )}
            </div>
        )}

      </CardContent>
    </Card>
  );
}
