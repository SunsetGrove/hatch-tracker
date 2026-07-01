"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { toast } from "sonner";

import type {
  PlannerBlackout,
  PlannerStream,
  SpeciesRef,
} from "@/server/db/schema";
import {
  createBlackout,
  createStream,
  deleteBlackout,
  deleteStream,
  updateBlackout,
  updateStream,
} from "@/server/actions/planner";
import type { Blackout } from "@/lib/calc/planner-calc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  BlackoutSection,
  type BlackoutDraft,
} from "@/components/planner/blackout-section";
import {
  StreamCard,
  type SpeciesOption,
  type StreamDraft,
} from "@/components/planner/stream-card";
import { NewStreamForm } from "@/components/planner/new-stream-form";

interface PlannerClientProps {
  initialBlackouts: PlannerBlackout[];
  initialStreams: PlannerStream[];
  speciesOptions: SpeciesRef[];
  today: string;
}

export function PlannerClient({
  initialBlackouts,
  initialStreams,
  speciesOptions,
  today,
}: PlannerClientProps) {
  const router = useRouter();
  const [addingStream, setAddingStream] = React.useState(false);
  const [activeStreamId, setActiveStreamId] = React.useState<string | null>(
    initialStreams[0]?.id ?? null
  );

  const blackouts: Blackout[] = initialBlackouts.map((b) => ({
    startDate: b.startDate,
    endDate: b.endDate,
    bufferDays: b.bufferDays,
  }));

  const speciesOpts: SpeciesOption[] = speciesOptions.map((s) => ({
    id: s.id,
    name: s.name,
    hatchDays: s.hatchDays,
    candleDay: s.candleDay,
    lockdownDay: s.lockdownDay,
    pickupDay: s.pickupDay,
  }));

  async function handleCreateBlackout(draft: BlackoutDraft) {
    const result = await createBlackout(draft);
    if (!result.success) {
      toast.error(result.error ?? "Failed to create blackout window");
      return;
    }
    toast.success("Blackout window added");
    router.refresh();
  }

  async function handleUpdateBlackout(id: string, draft: BlackoutDraft) {
    const result = await updateBlackout(id, draft);
    if (!result.success) {
      toast.error(result.error ?? "Failed to update blackout window");
      return;
    }
    toast.success("Blackout window updated");
    router.refresh();
  }

  async function handleDeleteBlackout(id: string) {
    const result = await deleteBlackout(id);
    if (!result.success) {
      toast.error(result.error ?? "Failed to delete blackout window");
      return;
    }
    toast.success("Blackout window removed");
    router.refresh();
  }

  async function handleCreateStream(draft: StreamDraft) {
    const result = await createStream({
      ...draft,
      sortOrder: initialStreams.length,
    });
    if (!result.success) {
      toast.error(result.error ?? "Failed to create stream");
      return;
    }
    toast.success("Stream added");
    setAddingStream(false);
    router.refresh();
  }

  async function handleSaveStream(id: string, draft: StreamDraft) {
    const existing = initialStreams.find((s) => s.id === id);
    const result = await updateStream(id, {
      ...draft,
      sortOrder: existing?.sortOrder ?? 0,
    });
    if (!result.success) {
      toast.error(result.error ?? "Failed to save stream");
      return;
    }
    toast.success("Stream saved");
    router.refresh();
  }

  async function handleDeleteStream(id: string) {
    const result = await deleteStream(id);
    if (!result.success) {
      toast.error(result.error ?? "Failed to delete stream");
      return;
    }
    toast.success("Stream removed");
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <BlackoutSection
        blackouts={initialBlackouts}
        onCreate={handleCreateBlackout}
        onUpdate={handleUpdateBlackout}
        onDelete={handleDeleteBlackout}
      />

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Hatch Streams</CardTitle>
          {!addingStream && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => setAddingStream(true)}
            >
              <Plus className="size-4" /> Add Stream
            </Button>
          )}
        </CardHeader>
        <CardContent className="space-y-4">
          {speciesOpts.length === 0 && (
            <p className="text-muted-foreground text-sm">
              No species defined yet. Add a species on the Species screen
              before creating a stream.
            </p>
          )}

          {addingStream && (
            <NewStreamForm
              speciesOptions={speciesOpts}
              defaultName={`Stream ${initialStreams.length + 1}`}
              onCreate={handleCreateStream}
              onCancel={() => setAddingStream(false)}
            />
          )}

          {initialStreams.length === 0 && !addingStream && (
            <p className="text-muted-foreground text-sm">
              No streams yet. Add a stream to start generating hatch cycles.
            </p>
          )}

          {initialStreams.length > 0 && (
            <>
              {/* Desktop: tabs, selected stream's table renders full width below */}
              <div className="hidden lg:block">
                <Tabs
                  value={activeStreamId ?? initialStreams[0]?.id}
                  onValueChange={setActiveStreamId}
                >
                  <TabsList className="flex-wrap">
                    {initialStreams.map((s) => (
                      <TabsTrigger key={s.id} value={s.id}>
                        {s.name}
                      </TabsTrigger>
                    ))}
                  </TabsList>
                  {initialStreams.map((s) => (
                    <TabsContent key={s.id} value={s.id} className="pt-4">
                      <StreamCard
                        stream={{
                          id: s.id,
                          name: s.name,
                          speciesId: s.speciesId,
                          breedStrain: s.breedStrain ?? "",
                          firstSetDate: s.firstSetDate,
                          intervalDays: s.intervalDays,
                          cycleCount: s.cycleCount,
                        }}
                        speciesOptions={speciesOpts}
                        blackouts={blackouts}
                        today={today}
                        onSave={handleSaveStream}
                        onDelete={handleDeleteStream}
                      />
                    </TabsContent>
                  ))}
                </Tabs>
              </div>

              {/* Mobile: vertical accordion */}
              <div className="lg:hidden">
                <Accordion type="single" collapsible defaultValue={initialStreams[0]?.id}>
                  {initialStreams.map((s) => (
                    <AccordionItem key={s.id} value={s.id}>
                      <AccordionTrigger>{s.name}</AccordionTrigger>
                      <AccordionContent>
                        <StreamCard
                          stream={{
                            id: s.id,
                            name: s.name,
                            speciesId: s.speciesId,
                            breedStrain: s.breedStrain ?? "",
                            firstSetDate: s.firstSetDate,
                            intervalDays: s.intervalDays,
                            cycleCount: s.cycleCount,
                          }}
                          speciesOptions={speciesOpts}
                          blackouts={blackouts}
                          today={today}
                          onSave={handleSaveStream}
                          onDelete={handleDeleteStream}
                        />
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
