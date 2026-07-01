"use client";

import * as React from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export interface ArchiveFilterOptions {
  species: { id: string; name: string }[];
  breeds: string[];
  seasonYears: number[];
}

const ALL = "__all__";

/**
 * Filter bar for the Archive screen: species, breed/strain, season/year,
 * and a set-date range. Writes to the URL's search params so the server
 * component re-queries on navigation (no client-side data fetching).
 */
export function ArchiveFilters({ options }: { options: ArchiveFilterOptions }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function setParam(key: string, value: string | null) {
    const params = new URLSearchParams(searchParams.toString());
    if (!value || value === ALL) {
      params.delete(key);
    } else {
      params.set(key, value);
    }
    router.push(`${pathname}?${params.toString()}`);
  }

  function clearAll() {
    router.push(pathname);
  }

  const hasFilters = searchParams.toString().length > 0;

  return (
    <div className="flex flex-wrap items-end gap-3 rounded-lg border p-3">
      <div className="min-w-40">
        <Label className="mb-1 block text-xs">Species</Label>
        <Select
          value={searchParams.get("speciesId") ?? ALL}
          onValueChange={(value) => setParam("speciesId", value)}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="All species" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All species</SelectItem>
            {options.species.map((s) => (
              <SelectItem key={s.id} value={s.id}>
                {s.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="min-w-40">
        <Label className="mb-1 block text-xs">Breed / Strain</Label>
        <Select
          value={searchParams.get("breedStrain") ?? ALL}
          onValueChange={(value) => setParam("breedStrain", value)}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="All breeds" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All breeds</SelectItem>
            {options.breeds.map((b) => (
              <SelectItem key={b} value={b}>
                {b}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="min-w-32">
        <Label className="mb-1 block text-xs">Season / Year</Label>
        <Select
          value={searchParams.get("seasonYear") ?? ALL}
          onValueChange={(value) => setParam("seasonYear", value)}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="All years" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All years</SelectItem>
            {options.seasonYears.map((y) => (
              <SelectItem key={y} value={String(y)}>
                {y}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label className="mb-1 block text-xs">Set date from</Label>
        <Input
          type="date"
          defaultValue={searchParams.get("dateFrom") ?? ""}
          onChange={(e) => setParam("dateFrom", e.target.value || null)}
          className="w-40"
        />
      </div>

      <div>
        <Label className="mb-1 block text-xs">Set date to</Label>
        <Input
          type="date"
          defaultValue={searchParams.get("dateTo") ?? ""}
          onChange={(e) => setParam("dateTo", e.target.value || null)}
          className="w-40"
        />
      </div>

      {hasFilters ? (
        <Button variant="ghost" size="sm" onClick={clearAll}>
          Clear filters
        </Button>
      ) : null}
    </div>
  );
}
