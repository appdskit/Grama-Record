"use client";

import { useLanguage } from '@/hooks/use-language';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Book, FileCheck, Printer, FileInput } from 'lucide-react';

type StatsCardsProps = {
  stats: {
    total: number;
    submitted: number;
    reviewed: number;
    printed: number;
  };
};

export default function StatsCards({ stats }: StatsCardsProps) {
  const { t } = useLanguage();

  const cardData = [
    { title: t('totalRecords'), value: stats.total, icon: Book, color: 'text-sky-500' },
    { title: t('recordsSubmitted'), value: stats.submitted, icon: FileInput, color: 'text-amber-500' },
    { title: t('reviewed'), value: stats.reviewed, icon: FileCheck, color: 'text-emerald-500' },
    { title: t('printed'), value: stats.printed, icon: Printer, color: 'text-violet-500' },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
      {cardData.map((card, index) => (
        <Card key={index}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{card.title}</CardTitle>
            <card.icon className={`h-5 w-5 text-muted-foreground ${card.color}`} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{card.value}</div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
