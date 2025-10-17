"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { format } from "date-fns";
import { CalendarIcon, UploadCloud } from "lucide-react";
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
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { divisions } from "@/lib/data";

const fileSchema = z.any()
  .refine((file) => file?.length == 1, "File is required.")
  .refine((file) => file?.[0]?.size <= 5000000, `Max file size is 5MB.`)
  .optional();


export default function DeathRegistrationForm() {
  const { t } = useLanguage();
  const { toast } = useToast();

  const formSchema = z.object({
    deceasedName: z.string().min(2, { message: "Name must be at least 2 characters." }),
    address: z.string().min(5, { message: "Address is required." }),
    dateOfDeath: z.date({ required_error: "Date of death is required." }),
    gender: z.enum(["Male", "Female", "Other"]),
    age: z.coerce.number().min(0).max(150),
    causeOfDeath: z.string().min(2, { message: "Cause of death is required." }),
    placeOfDeath: z.enum(["Home", "Hospital", "Other"]),
    informantName: z.string().min(2, { message: "Informant name is required." }),
    informantAddress: z.string().min(5, { message: "Informant address is required." }),
    gnDivision: z.string({ required_error: "GN Division is required." }),
    deathConfirmation: z.any().refine((file) => file?.length == 1, "Death confirmation is required."),
    idCopy: fileSchema,
    otherDocument: fileSchema,
  });
  
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      deceasedName: "",
      address: "",
      age: 0,
      causeOfDeath: "",
      informantName: "",
      informantAddress: "",
      gnDivision: "div-01", // Assuming current officer's division
    },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    console.log(values);
    toast({
      title: "Registration Submitted",
      description: `Record for ${values.deceasedName} has been successfully submitted.`,
    });
    form.reset();
  }
  
  const FileUploadItem = ({ name, label }: { name: keyof z.infer<typeof formSchema>, label: string }) => (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{label}</FormLabel>
          <FormControl>
             <div className="relative">
                <UploadCloud className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input type="file" className="pl-10" onChange={(e) => field.onChange(e.target.files)} />
             </div>
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-2xl">{t("deathRegistrationForm")}</CardTitle>
        <CardDescription>{t('deceasedInfo')}</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <div className="space-y-4">
              <FormField
                control={form.control}
                name="deceasedName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("fullName")}</FormLabel>
                    <FormControl>
                      <Input placeholder={t("fullName")} {...field} />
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
                      <Input placeholder={t("address")} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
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
                  name="gender"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("gender")}</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder={t("gender")} />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="Male">{t("male")}</SelectItem>
                          <SelectItem value="Female">{t("female")}</SelectItem>
                          <SelectItem value="Other">{t("other")}</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="age"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("age")}</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder={t("age")} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="causeOfDeath"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("causeOfDeath")}</FormLabel>
                      <FormControl>
                        <Input placeholder={t("causeOfDeath")} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="placeOfDeath"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("placeOfDeath")}</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder={t("placeOfDeath")} />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="Home">{t("home")}</SelectItem>
                          <SelectItem value="Hospital">{t("hospital")}</SelectItem>
                          <SelectItem value="Other">{t("other")}</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            <Separator />
            
            <div className="space-y-4">
              <h3 className="text-lg font-medium">{t("informantInfo")}</h3>
              <FormField
                control={form.control}
                name="informantName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("informantName")}</FormLabel>
                    <FormControl>
                      <Input placeholder={t("informantName")} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="informantAddress"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("informantAddress")}</FormLabel>
                    <FormControl>
                      <Input placeholder={t("informantAddress")} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <Separator />

            <div className="space-y-4">
              <h3 className="text-lg font-medium">{t("gnDivision")} & {t('supportingFiles')}</h3>
              <FormField
                  control={form.control}
                  name="gnDivision"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("gnDivision")}</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder={t("gnDivision")} />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {divisions.map(div => (
                             <SelectItem key={div.id} value={div.id}>{div.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              <FileUploadItem name="deathConfirmation" label={t("deathConfirmation")} />
              <FileUploadItem name="idCopy" label={t("idCopy")} />
              <FileUploadItem name="otherDocument" label={t("otherDocument")} />
            </div>

            <Button type="submit" className="w-full md:w-auto">{t("submitRegistration")}</Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
