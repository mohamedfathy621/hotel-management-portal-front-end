import type { ICrudService } from "../interfaces/ICrudService";
import type { ListQuery, Paginated } from "../../Models/Api";
import { delay, findOr404, nowIso, paginate } from "./stubUtils";

export interface StubCrudOptions<T, TCreate, TUpdate, TQuery> {
  /** Entity name for 404 messages. */
  entity: string;
  /** The live stubDb array. */
  collection: () => T[];
  /** List filter (search, foreign keys ...). */
  filter?: (item: T, query: TQuery) => boolean;
  sort?: (a: T, b: T) => number;
  /** Validates (throw ApiError) and builds the stored record. */
  build: (input: TCreate) => T;
  /** Validates and applies an update to the stored record. */
  apply: (item: T, input: TUpdate) => void;
  /** Throw (e.g. conflict) to block a delete; can also cascade. */
  beforeRemove?: (item: T) => void;
  /** Adds relations / counts to a response copy. */
  expand?: (item: T) => T;
}

/**
 * In-memory implementation of ICrudService over a stubDb collection.
 * Feature stubs extend it and pass their rules as options.
 */
export class StubCrud<T extends { id: string }, TCreate, TUpdate = Partial<TCreate>, TQuery extends ListQuery = ListQuery>
  implements ICrudService<T, TCreate, TUpdate, TQuery>
{
  protected options: StubCrudOptions<T, TCreate, TUpdate, TQuery>;

  constructor(options: StubCrudOptions<T, TCreate, TUpdate, TQuery>) {
    this.options = options;
  }

  protected expand(item: T): T {
    return this.options.expand ? this.options.expand(item) : item;
  }

  async list(query: TQuery = {} as TQuery): Promise<Paginated<T>> {
    const { collection, filter, sort } = this.options;
    let items = collection().filter((item) => (filter ? filter(item, query) : true));
    if (sort) items = [...items].sort(sort);
    return paginate(items.map((item) => this.expand(item)), query);
  }

  async getById(id: string): Promise<T> {
    return delay(this.expand(findOr404(this.options.collection(), id, this.options.entity)));
  }

  async create(input: TCreate): Promise<T> {
    const item = this.options.build(input);
    this.options.collection().push(item);
    return delay(this.expand(item));
  }

  async update(id: string, input: TUpdate): Promise<T> {
    const item = findOr404(this.options.collection(), id, this.options.entity);
    this.options.apply(item, input);
    if ("updatedAt" in item) (item as { updatedAt: string }).updatedAt = nowIso();
    return delay(this.expand(item));
  }

  async remove(id: string): Promise<void> {
    const items = this.options.collection();
    const item = findOr404(items, id, this.options.entity);
    this.options.beforeRemove?.(item);
    items.splice(items.indexOf(item), 1);
    await delay(undefined);
  }
}

/** Copies only the defined keys of `input` onto `item` (PATCH semantics). */
export function patch<T extends object>(item: T, input: object) {
  Object.entries(input).forEach(([key, value]) => {
    if (value !== undefined) (item as Record<string, unknown>)[key] = value;
  });
}
