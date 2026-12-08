import { useState } from "react";
import PageHeader from "../../common-components/page-header";
import InfoCard from "../../common-components/info-card";
import SearchBar from "../../common-components/search-bar";
import FilterBar from "../../common-components/filter-bar";
import LoadingSpinner from "../../common-components/Loading-Spinner";
import PaginationHandler from "../../data-displays/pagination-handler";
import { usePaginatedList } from "../../Logic/hooks/usePaginatedList";
import appinjector from "../../DI";
import { strings } from "../../string";
import { colors } from "../../color";

const attractionService = appinjector.resolve("IAttractionService");
const noSearch = async () => [];

function GuestAttractionsPage() {
  const [search, setSearch] = useState("");
  const list = usePaginatedList((query) => attractionService.list(query), { search }, 12);

  return (
    <>
      <PageHeader title={strings.attractions.en} subtitle={strings.guestAttractionsSubtitle.en} />
      <FilterBar>
        <SearchBar type="Auto" id="guest-attraction-search" label={strings.search.en} minimumSearchLength={1} searchFunction={noSearch} choice={search} setChoice={setSearch} />
      </FilterBar>
      {list.loading ? (
        <LoadingSpinner />
      ) : list.error ? (
        <p className={`text-sm ${colors.form.error}`}>{list.error}</p>
      ) : list.items.length === 0 ? (
        <p className={`text-sm ${colors.form.hint}`}>{strings.noDataFound.en}</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 mb-6">
          {list.items.map((a) => (
            <InfoCard key={a.id} title={a.name} icon="bx bx-map-pin">
              <p className="text-sm">{a.description}</p>
              <p className={`text-xs ${colors.form.hint}`}>
                <i className="bx bx-current-location"></i> {a.location} · {a.distance}
                {a.branch && ` · ${strings.near.en} ${a.branch.name}`}
              </p>
            </InfoCard>
          ))}
        </div>
      )}
      {list.pagination.total_pages > 1 && <PaginationHandler pagination={list.pagination} dispatch={list.dispatch} />}
    </>
  );
}
export default GuestAttractionsPage;
