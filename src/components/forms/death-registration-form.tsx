
"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { useLanguage } from "@/hooks/use-language";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { useFirestore } from "@/firebase";
import { addDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { collection } from "firebase/firestore";
import type { Officer } from "@/lib/types";
import { mainDivisions } from "@/lib/divisions-data";
import { RadioGroup, RadioGroupItem } from "../ui/radio-group";

type DeathRegistrationFormProps = {
  officer: Officer;
};

export default function DeathRegistrationForm({ officer }: DeathRegistrationFormProps) {
  const { t } = useLanguage();
  const { toast } = useToast();
  const firestore = useFirestore();

  const getDivisionName = (id: string, type: 'main' | 'gn') => {
    if (type === 'main') {
      return mainDivisions.find(d => d.id === id)?.name || id;
    }
    const mainDiv = mainDivisions.find(d => d.gnDivisions.some(gn => gn.id === id));
    return mainDiv?.gnDivisions.find(gn => gn.id === id)?.name || id;
  };

  const formSchema = z.object({
    divisionId: z.string().min(1, "Please select a division for this registration."),
    phase: z.string().min(1, "Please select a phase."),
    hhNumber: z.string().min(1, { message: "HH Number is required." }),
    nic: z.string().min(10, { message: "Valid NIC is required." }),
    beneficiaryName: z.string().min(2, { message: "Name must be at least 2 characters." }),
    address: z.string().min(5, { message: "Address is required." }),
    selectedCategory: z.enum(["Severely Poor", "Poor", "Vulnerable", "Transient"]),
    dateOfDeath: z.date({ required_error: "Date of death is required." }),
    deathCertificateNumber: z.string().optional(),
    
    hasSuccessor: z.boolean().default(false),
    
    successorName: z.string().optional(),
    successorAddress: z.string().optional(),
    successorNic: z.string().optional(),
    successorRelationship: z.string().optional(),
    successorContact: z.string().optional(),
    remarks: z.string().optional(),
  }).refine(data => {
    if (data.hasSuccessor) {
      return !!data.successorName && !!data.successorAddress && !!data.successorNic && !!data.successorRelationship && !!data.successorContact;
    }
    return true;
  }, {
    message: "Successor information is required when the box is checked.",
    path: ["successorName"], // you can point to any of the successor fields
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      hasSuccessor: false,
      divisionId: officer.gnDivisionId,
      phase: "",
    },
  });

  const hasSuccessor = form.watch("hasSuccessor");

  function onSubmit(values: z.infer<typeof formSchema>) {
    const collectionRef = collection(firestore, 'death_registrations');
    addDocumentNonBlocking(collectionRef, {
      ...values,
      dateOfDeath: values.dateOfDeath.toISOString(),
      status: 'Submitted',
      submissionDate: new Date().toISOString(),
      officerId: officer.id,
      officerName: officer.name
    });

    toast({
      title: "Registration Submitted",
      description: `Record for ${values.beneficiaryName} has been successfully submitted.`,
    });
    form.reset({
      hasSuccessor: false,
      divisionId: officer.gnDivisionId,
      phase: "",
    });
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">

        {officer.actingGnDivisionId && (
          <FormField
            control={form.control}
            name="divisionId"
            render={({ field }) => (
              <FormItem className="space-y-3">
                <FormLabel>Select Division for this Registration</FormLabel>
                <FormControl>
                  <RadioGroup
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                    className="flex flex-col space-y-2 sm:flex-row sm:space-x-4 sm:space-y-0"
                  >
                    <FormItem className="flex items-center space-x-3 space-y-0">
                      <FormControl>
                        <RadioGroupItem value={officer.gnDivisionId} />
                      </FormControl>
                      <FormLabel className="font-normal">
                        Own: {getDivisionName(officer.gnDivisionId, 'gn')}
                      </FormLabel>
                    </FormItem>
                    <FormItem className="flex items-center space-x-3 space-y-0">
                      <FormControl>
                        <RadioGroupItem value={officer.actingGnDivisionId!} />
                      </FormControl>
                      <FormLabel className="font-normal">
                        Acting: {getDivisionName(officer.actingGnDivisionId, 'gn')}
                      </FormLabel>
                    </FormItem>
                  </RadioGroup>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        )}
        
        {/* Section 1: Beneficiary Information */}
        <div className="space-y-4">
            <h3 className="text-lg font-medium">{t("beneficiaryInformation")}</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <FormField
              control={form.control}
              name="phase"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("phase")}</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder={t("phase")} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="Phase 1">{t("phase1")}</SelectItem>
                      <SelectItem value="Phase 2">{t("phase2")}</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="hhNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("hhNumber")}</FormLabel>
                  <FormControl>
                    <Input placeholder={t("hhNumber")} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="nic"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("nic")}</FormLabel>
                  <FormControl>
                    <Input placeholder={t("nic")} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <FormField
            control={form.control}
            name="beneficiaryName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("beneficiaryName")}</FormLabel>
                <FormControl>
                  <Input placeholder={t("beneficiaryName")} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="address"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("address")}</FormLabel>
                <FormControl>
                  <Textarea placeholder={t("address")} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <FormField
              control={form.control}
              name="selectedCategory"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("selectedCategory")}</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder={t("selectedCategory")} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="Severely Poor">{t("severelyPoor")}</SelectItem>
                      <SelectItem value="Poor">{t("poor")}</SelectItem>
                      <SelectItem value="Vulnerable">{t("vulnerable")}</SelectItem>
                      <SelectItem value="Transient">{t("transient")}</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="dateOfDeath"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>{t("dateOfDeath")}</FormLabel>
                  <Popover>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant={"outline"}
                          className={`w-full pl-3 text-left font-normal ${!field.value && "text-muted-foreground"}`}
                        >
                          {field.value ? (
                            format(field.value, "PPP")
                          ) : (
                            <span>{t("dateOfDeath")}</span>
                          )}
                          <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={field.value}
                        onSelect={field.onChange}
                        disabled={(date) => date > new Date() || date < new Date("1900-01-01")}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="deathCertificateNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("deathCertificateNumber")} ({t("optional")})</FormLabel>
                  <FormControl>
                    <Input placeholder={t("deathCertificateNumber")} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </div>

        <Separator />
        
        {/* Section 2: Successor Information */}
        <div className="space-y-4">
          <h3 className="text-lg font-medium">{t("successorInformation")}</h3>
            <FormField
            control={form.control}
            name="hasSuccessor"
            render={({ field }) => (
              <FormItem className="flex flex-row items-center space-x-3 space-y-0 rounded-md border p-4">
                <FormControl>
                  <Checkbox
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                </FormControl>
                <div className="space-y-1 leading-none">
                  <FormLabel>
                    {t("hasSuccessor")}
                  </FormLabel>
                </div>
              </FormItem>
            )}
          />

          {hasSuccessor && (
            <div className="space-y-4 pt-4 border-t mt-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="successorName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("successorName")}</FormLabel>
                      <FormControl>
                        <Input placeholder={t("successorName")} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="successorNic"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("successorNic")}</FormLabel>
                      <FormControl>
                        <Input placeholder={t("successorNic")} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name="successorAddress"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("successorAddress")}</FormLabel>
                    <FormControl>
                      <Textarea placeholder={t("successorAddress")} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="successorRelationship"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("successorRelationship")}</FormLabel>
                      <FormControl>
                        <Input placeholder={t("successorRelationship")} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="successorContact"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("successorContact")}</FormLabel>
                      <FormControl>
                        <Input placeholder={t("successorContact")} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>
          )}
        </div>

        <Separator />

        {/* Section 3: Submission */}
        <div className="space-y-4">
          <h3 className="text-lg font-medium">{t("submission")}</h3>
            <FormField
            control={form.control}
            name="remarks"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("remarks")}</FormLabel>
                <FormControl>
                  <Textarea placeholder={t("remarks")} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <p className="text-sm text-muted-foreground">{t("submitPrompt")}</p>
          <Button type="submit" className="w-full md:w-auto">{t("submitRegistration")}</Button>
        </div>
      </form>
    </Form>
  );
}

    