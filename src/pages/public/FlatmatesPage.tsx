import { useMemo, useState } from 'react';
import { AlertCircle, RotateCcw, Search, Users } from 'lucide-react';
import { DevelopmentModeBanner } from '@/components/common/DevelopmentModeBanner';
import { EmptyState } from '@/components/common/EmptyState';
import { FlatmateCardSkeleton } from '@/components/common/LoadingSkeletons';
import { FlatmateCard } from '@/components/flatmate/FlatmateCard';
import { FlatmateDetailDialog } from '@/components/flatmate/FlatmateDetailDialog';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useFlatmatesQuery } from '@/hooks/useFlatmatesQuery';
import { useSavedItems } from '@/hooks/useSavedItems';
import { FIXTURE_CITIES } from '@/services/api/fixtures';
import type {
  FlatmateCandidate,
  FlatmateFilters,
  SleepSchedule,
  WorkMode,
} from '@/types/domain';

export default function FlatmatesPage() {
  const [query, setQuery] = useState('');
  const [city, setCity] = useState('all');
  const [workMode, setWorkMode] = useState<WorkMode | 'all'>('all');
  const [sleepSchedule, setSleepSchedule] = useState<SleepSchedule | 'all'>('all');
  const [maxBudgetInput, setMaxBudgetInput] = useState('');
  const [selectedCandidate, setSelectedCandidate] = useState<FlatmateCandidate | null>(null);

  const { savedFlatmateIds, toggleSavedFlatmate } = useSavedItems();

  const filters: FlatmateFilters = useMemo(
    () => ({
      query,
      city,
      workMode,
      sleepSchedule,
      maxBudget: maxBudgetInput ? Number(maxBudgetInput) : undefined,
    }),
    [query, city, workMode, sleepSchedule, maxBudgetInput],
  );

  const { data, isLoading, isError, error, refetch } = useFlatmatesQuery(filters);

  const resetFilters = () => {
    setQuery('');
    setCity('all');
    setWorkMode('all');
    setSleepSchedule('all');
    setMaxBudgetInput('');
  };

  return (
    <PublicLayout>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-6">
          <DevelopmentModeBanner context="Compatibility percentages shown below are static Phase 1 sample placeholders until the Scikit-learn FastAPI matching service connects." />
        </div>

        <div className="border-b border-slate-200 pb-6">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Flatmate Discovery
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Compare lifestyle routines, work modes, target localities, and monthly budget ceilings.
          </p>
        </div>

        {/* Filtering Controls */}
        <section
          aria-label="Flatmate filtering controls"
          className="mt-6 rounded-xl border border-slate-200 bg-white p-5"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <div className="space-y-1.5">
              <Label htmlFor="flatmate-search">Search</Label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <Input
                  id="flatmate-search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Name, role, locality..."
                  className="pl-9"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>Preferred City</Label>
              <Select value={city} onValueChange={setCity}>
                <SelectTrigger aria-label="Preferred city filter">
                  <SelectValue placeholder="All cities" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All cities</SelectItem>
                  {FIXTURE_CITIES.map((item) => (
                    <SelectItem key={item} value={item}>
                      {item}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label>Work Mode</Label>
              <Select
                value={workMode}
                onValueChange={(val) => setWorkMode(val as WorkMode | 'all')}
              >
                <SelectTrigger aria-label="Work mode filter">
                  <SelectValue placeholder="Any work mode" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Any work mode</SelectItem>
                  <SelectItem value="remote">Remote work</SelectItem>
                  <SelectItem value="hybrid">Hybrid schedule</SelectItem>
                  <SelectItem value="on_site">On-site work</SelectItem>
                  <SelectItem value="student">University / research</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label>Sleep Routine</Label>
              <Select
                value={sleepSchedule}
                onValueChange={(val) => setSleepSchedule(val as SleepSchedule | 'all')}
              >
                <SelectTrigger aria-label="Sleep routine filter">
                  <SelectValue placeholder="Any routine" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Any routine</SelectItem>
                  <SelectItem value="early_bird">Early riser</SelectItem>
                  <SelectItem value="flexible">Flexible schedule</SelectItem>
                  <SelectItem value="night_owl">Night owl</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="flatmate-budget">Max Budget (₹/mo)</Label>
              <Input
                id="flatmate-budget"
                type="number"
                min={0}
                step={1000}
                value={maxBudgetInput}
                onChange={(e) => setMaxBudgetInput(e.target.value)}
                placeholder="e.g. 25000"
              />
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 text-xs text-slate-600">
            <p className="tabular-nums">
              {isLoading
                ? 'Loading sample profiles...'
                : `${data?.pagination.totalItems ?? 0} sample flatmate profiles shown`}
            </p>
            <Button type="button" variant="ghost" size="sm" onClick={resetFilters}>
              <RotateCcw className="h-3.5 w-3.5" />
              Reset filters
            </Button>
          </div>
        </section>

        {/* Flatmates Grid */}
        <section aria-label="Flatmate profiles" className="mt-8">
          {isLoading ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <FlatmateCardSkeleton key={index} />
              ))}
            </div>
          ) : isError ? (
            <div className="rounded-xl border border-red-200 bg-white p-8 text-center">
              <AlertCircle className="mx-auto h-8 w-8 text-red-600" />
              <h2 className="mt-3 text-base font-semibold text-slate-900">
                Unable to load flatmate profiles
              </h2>
              <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-600">
                {error instanceof Error ? error.message : 'FastAPI request failed.'}
              </p>
              <Button onClick={() => void refetch()} variant="outline" className="mt-5">
                Retry request
              </Button>
            </div>
          ) : !data || data.items.length === 0 ? (
            <EmptyState
              icon={Users}
              title="No matching flatmate profiles"
              description="Try widening your city, routine, or budget filter to view additional Phase 1 sample profiles."
              actionLabel="Reset filters"
              onAction={resetFilters}
            />
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {data.items.map((candidate) => (
                <FlatmateCard
                  key={candidate.id}
                  candidate={candidate}
                  isSaved={savedFlatmateIds.includes(candidate.id)}
                  onToggleSave={toggleSavedFlatmate}
                  onSelect={setSelectedCandidate}
                />
              ))}
            </div>
          )}
        </section>
      </div>

      <FlatmateDetailDialog
        candidate={selectedCandidate}
        open={Boolean(selectedCandidate)}
        onOpenChange={(open) => {
          if (!open) setSelectedCandidate(null);
        }}
        isSaved={selectedCandidate ? savedFlatmateIds.includes(selectedCandidate.id) : false}
        onToggleSave={toggleSavedFlatmate}
      />
    </PublicLayout>
  );
}
