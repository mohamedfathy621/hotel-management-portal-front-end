import type { ListQuery, Paginated } from "../../Models/Api";

/**
 * Standard REST resource contract (list / get / create / update / delete).
 * Feature interfaces are aliases or extensions of it, e.g.
 *   export type IBranchService = ICrudService<Branch, BranchInput, Partial<BranchInput>, BranchQuery>;
 *
 * Call methods through a lambda when passing them around (`(q) => service.list(q)`),
 * they are ordinary class methods.
 */
export interface ICrudService<T, TCreate, TUpdate = Partial<TCreate>, TQuery extends ListQuery = ListQuery> {
  list(query?: TQuery): Promise<Paginated<T>>;
  getById(id: string): Promise<T>;
  create(input: TCreate): Promise<T>;
  update(id: string, input: TUpdate): Promise<T>;
  remove(id: string): Promise<void>;
}
