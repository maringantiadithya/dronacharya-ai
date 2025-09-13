
'use client';

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { SolarSystem } from './solar-system';
import { PeriodicTable } from './periodic-table';

export function SimulationsClient() {
  return (
    <Tabs defaultValue="solar-system" className="h-full flex flex-col">
        <TabsList className="w-full mx-auto max-w-sm">
        <TabsTrigger value="solar-system" className="w-full">Solar System</TabsTrigger>
        <TabsTrigger value="periodic-table" className="w-full">Periodic Table</TabsTrigger>
        </TabsList>
        <TabsContent value="solar-system" className="flex-grow mt-4">
            <SolarSystem />
        </TabsContent>
        <TabsContent value="periodic-table" className="flex-grow mt-4">
            <PeriodicTable />
        </TabsContent>
    </Tabs>
  );
}
