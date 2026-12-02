import { useMemo, useState } from 'react';
import { AlertCircle, Building2, ChevronLeft, ChevronRight, RotateCcw, Search } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { DevelopmentModeBanner } from '@/components/common/DevelopmentModeBanner';
import { EmptyState } from '@/components/common/EmptyState';
import { PropertyCardSkeleton } from '@/components/common/LoadingSkeletons';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { PropertyCard } from '@/components/property/PropertyCard';
import { PropertyDetailDialog } from '@/components/property/PropertyDetailDialog';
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
import { usePropertiesQuery } from '@/hooks/usePropertiesQuery';
import { useSavedItems } from '@/hooks/useSavedItems';
import { FIXTURE_CITIES, FIXTURE_LOCALITIES } from '@/services/api/fixtures';
import type {
  FurnishingType,
  PropertyCategory,
  PropertyFilters,
  PropertyListing,
  PropertySortOption,
} from '@/types/domain';

const DEFAULT_PAGE_SIZE = 6;

export default function ExplorePage() {
  const [searchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') ?? '';
  const initialCity = searchParams.get('city') ?? 'all';

  const [query, setQuery] = useState(initialQuery);
  const [city, setCity] = useState(initialCity);
  const [locality, setLocality] = useState('all');
  const [minBudgetInput, setMinBudgetInput] = useState('');
  const [maxBudgetInput, setMaxBudgetInput] = useState('');
  const [category, setCategory] = useState<PropertyCategory | 'all'>('all');
  const [furnishing, setFurnishing] = useState<FurnishingType | 'all'>('all');
  const [sort, setSort] = useState<PropertySortOption>('recommended');
  const [page, setPage] = useState(1);
  const [simulateLoading, setSimulateLoading] = useState(false);
  const [selectedProperty, setSelectedProperty] = useState<PropertyListing | null>(null);

  const { savedPropertyIds, toggleSavedProperty } = useSavedItems();

  const availableLocalities = useMemo(() => {
    if (city !== 'all' && FIXTURE_LOCALITIES[city]) {
      return FIXTURE_LOCALITIES[city];
    }
    return Object.values(FIXTURE_LOCALITIES).flat();
  }, [city]);

  const filters: PropertyFilters = useMemo(
    () => ({
      query,
      city,
      locality,
      minBudget: minBudgetInput ? Number(minBudgetInput) : undefined,
      maxBudget: maxBudgetInput ? Number(maxBudgetInput) : undefined,
      category,
      furnishing,
      sort,
      page,
      pageSize: DEFAULT_PAGE_SIZE,
    }),
    [query, city, locality, minBudgetInput, maxBudgetInput, category, furnishing, sort, page],
  );

  const { data, isLoading, isFetching, isError, error, refetch } = usePropertiesQuery(
    filters,
    simulateLoading ? 900 : 0,
  );

  const handleCityChange = (nextCity: string) => {
    setCity(nextCity);
    setLocality('all');
    setPage(1);
  };

  const resetFilters = () => {
    setQuery('');
    setCity('all');
    setLocality('all');
    setMinBudgetInput('');
    setMaxBudgetInput('');
    setCategory('all');
    setFurnishing('all');
    setSort('recommended');
    setPage(1);
  };

  const showSkeletons = isLoading || (simulateLoading && isFetching);

  return (
    <PublicLayout>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-6">
          <DevelopmentModeBanner context="Explore listings are clearly labeled Phase 1 development fixtures, not live rental inventory." />
        </div>

        <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Explore Accommodation
            </h1>
            <p className="mt-1.5 text-sm text-slate-600">
              Filter by city, locality, monthly rent range, property type, and furnishing level.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setSimulateLoading((prev) => !prev);
              }}
            >
              {simulateLoading ? 'Disable loading preview' : 'Preview loading state'}
            </Button>
          </div>
        </div>

        {/* Filter Bar */}
        <section
          aria-label="Accommodation filters"
          className="mt-6 rounded-xl border border-slate-200 bg-white p-5"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-1.5">
              <Label htmlFor="explore-search">Search</Label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <Input
                  id="explore-search"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Title, locality, amenity..."
                  className="pl-9"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>City</Label>
              <Select value={city} onValueChange={handleCityChange}>
                <SelectTrigger aria-label="City filter">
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
              <Label>Locality</Label>
              <Select
                value={locality}
                onValueChange={(val) => {
                  setLocality(val);
                  setPage(1);
                }}
              >
                <SelectTrigger aria-label="Locality filter">
                  <SelectValue placeholder="All localities" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All localities</SelectItem>
                  {availableLocalities.map((loc) => (
                    <SelectItem key={loc} value={loc}>
                      {loc}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label>Category</Label>
              <Select
                value={category}
                onValueChange={(val) => {
                  setCategory(val as PropertyCategory | 'all');
                  setPage(1);
                }}
              >
                <SelectTrigger aria-label="Property category filter">
                  <SelectValue placeholder="All categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All categories</SelectItem>
                  <SelectItem value="studio">Studio</SelectItem>
                  <SelectItem value="private_room">Private Room</SelectItem>
                  <SelectItem value="shared_apartment">Shared Apartment</SelectItem>
                  <SelectItem value="co_living">Co-Living Suite</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label>Furnishing</Label>
              <Select
                value={furnishing}
                onValueChange={(val) => {
                  setFurnishing(val as FurnishingType | 'all');
                  setPage(1);
                }}
              >
                <SelectTrigger aria-label="Furnishing filter">
                  <SelectValue placeholder="Any furnishing" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Any furnishing</SelectItem>
                  <SelectItem value="fully_furnished">Fully Furnished</SelectItem>
                  <SelectItem value="semi_furnished">Semi-Furnished</SelectItem>
                  <SelectItem value="unfurnished">Unfurnished</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="min-budget">Min Rent (₹/mo)</Label>
              <Input
                id="min-budget"
                type="number"
                min={0}
                step={1000}
                value={minBudgetInput}
                onChange={(e) => {
                  setMinBudgetInput(e.target.value);
                  setPage(1);
                }}
                placeholder="e.g. 12000"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="max-budget">Max Rent (₹/mo)</Label>
              <Input
                id="max-budget"
                type="number"
                min={0}
                step={1000}
                value={maxBudgetInput}
                onChange={(e) => {
                  setMaxBudgetInput(e.target.value);
                  setPage(1);
                }}
                placeholder="e.g. 30000"
              />
            </div>

            <div className="space-y-1.5">
              <Label>Sort Order</Label>
              <Select
                value={sort}
                onValueChange={(val) => {
                  setSort(val as PropertySortOption);
                  setPage(1);
                }}
              >
                <SelectTrigger aria-label="Sort properties">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="recommended">Default Order</SelectItem>
                  <SelectItem value="rent_asc">Rent: Low to High</SelectItem>
                  <SelectItem value="rent_desc">Rent: High to Low</SelectItem>
                  <SelectItem value="newest">Earliest Available</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 text-xs text-slate-600">
            <p className="tabular-nums">
              {showSkeletons
                ? 'Loading sample fixtures...'
                : `${data?.pagination.totalItems ?? 0} sample listings matched`}
            </p>
            <Button type="button" variant="ghost" size="sm" onClick={resetFilters}>
              <RotateCcw className="h-3.5 w-3.5" />
              Reset filters
            </Button>
          </div>
        </section>

        {/* Results Grid */}
        <section aria-label="Accommodation results" className="mt-8">
          {showSkeletons ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <PropertyCardSkeleton key={index} />
              ))}
            </div>
          ) : isError ? (
            <div className="rounded-xl border border-red-200 bg-white p-8 text-center">
              <AlertCircle className="mx-auto h-8 w-8 text-red-600" />
              <h2 className="mt-3 text-base font-semibold text-slate-900">
                Unable to load listings from API
              </h2>
              <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-600">
                {error instanceof Error
                  ? error.message
                  : 'Unexpected API error while querying FastAPI.'}
              </p>
              <Button onClick={() => void refetch()} variant="outline" className="mt-5">
                Retry request
              </Button>
            </div>
          ) : !data || data.items.length === 0 ? (
            <EmptyState
              icon={Building2}
              title="No matching properties found"
              description="No Phase 1 sample fixtures match your current city, budget, or furnishing criteria."
              actionLabel="Clear all filters"
              onAction={resetFilters}
            />
          ) : (
            <>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {data.items.map((property) => (
                  <PropertyCard
                    key={property.id}
                    property={property}
                    isSaved={savedPropertyIds.includes(property.id)}
                    onToggleSave={toggleSavedProperty}
                    onSelect={setSelectedProperty}
                  />
                ))}
              </div>

              {/* Pagination */}
              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-6">
                <p className="text-sm text-slate-600 tabular-nums">
                  Page {data.pagination.page} of {data.pagination.totalPages}
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={data.pagination.page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={data.pagination.page >= data.pagination.totalPages}
                    onClick={() => setPage((p) => p + 1)}
                  >
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </>
          )}
        </section>
      </div>

      <PropertyDetailDialog
        property={selectedProperty}
        open={Boolean(selectedProperty)}
        onOpenChange={(open) => {
          if (!open) setSelectedProperty(null);
        }}
        isSaved={selectedProperty ? savedPropertyIds.includes(selectedProperty.id) : false}
        onToggleSave={toggleSavedProperty}
      />
    </PublicLayout>
  );
}
