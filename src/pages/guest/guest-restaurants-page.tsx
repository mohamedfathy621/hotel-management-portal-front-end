import { useState } from "react";
import PageHeader from "../../common-components/page-header";
import InfoCard from "../../common-components/info-card";
import CommonDialouge from "../../common-components/common-dialouge";
import LoadingSpinner from "../../common-components/Loading-Spinner";
import DataTable, { type DataTableColumn } from "../../data-displays/data-table";
import { usePaginatedList } from "../../Logic/hooks/usePaginatedList";
import { useRestaurantMenu } from "../../Logic/hooks/useOptions";
import { formatMoney } from "../../Logic/format";
import type { MenuItem, Restaurant } from "../../Models/Dining";
import appinjector from "../../DI";
import { strings } from "../../string";
import { colors } from "../../color";

const restaurantService = appinjector.resolve("IRestaurantService");

const menuColumns: DataTableColumn<MenuItem>[] = [
  { header: strings.name.en, key: "name" },
  { header: strings.description.en, key: "description" },
  { header: strings.price.en, render: (i) => formatMoney(i.price) },
];

function MenuTable({ restaurantId }: { restaurantId: string }) {
  const menu = useRestaurantMenu(restaurantId);
  return (
    <DataTable
      columns={menuColumns}
      data={menu.items}
      rowKey={(i) => i.id}
      loading={menu.loading}
      noDataFound={strings.emptyMenu.en}
    />
  );
}

function GuestRestaurantsPage() {
  const list = usePaginatedList((query) => restaurantService.list(query), {}, 50);
  const [open, setOpen] = useState<Restaurant | null>(null);

  return (
    <>
      <PageHeader title={strings.restaurants.en} subtitle={strings.guestRestaurantsSubtitle.en} />
      {list.loading ? (
        <LoadingSpinner />
      ) : list.error ? (
        <p className={`text-sm ${colors.form.error}`}>{list.error}</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {list.items.map((r) => (
            <InfoCard key={r.id} title={r.name} icon="bx bx-restaurant" onClick={() => setOpen(r)}>
              <p className={`text-sm ${colors.form.hint}`}>
                {r.branch?.name} · {r._count?.items ?? 0} {strings.menuItems.en.toLowerCase()}
              </p>
            </InfoCard>
          ))}
        </div>
      )}
      <CommonDialouge
        showDialouge={open !== null}
        closeDialouge={() => setOpen(null)}
        title={`${strings.menu.en} · ${open?.name ?? ""}`}
        sizeType="large"
      >
        {open ? <MenuTable restaurantId={open.id} /> : <LoadingSpinner />}
      </CommonDialouge>
    </>
  );
}
export default GuestRestaurantsPage;
