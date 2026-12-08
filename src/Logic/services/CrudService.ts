import type { ISendRequest } from "../interfaces/ISendRequests";
import type { ICrudService } from "../interfaces/ICrudService";
import type { ListQuery, Paginated } from "../../Models/Api";
import { createApi, type Api } from "./apiHelpers";

/**
 * Real implementation of a standard resource at `basePath` (e.g. "/branches").
 *
 *   export class BranchService extends CrudService<Branch, BranchInput, Partial<BranchInput>, BranchQuery> {
 *     public static inject = ["ISendRequest"] as const;
 *     constructor(sendRequest: ISendRequest) { super(sendRequest, "/branches"); }
 *   }
 */
export class CrudService<T, TCreate, TUpdate = Partial<TCreate>, TQuery extends ListQuery = ListQuery>
  implements ICrudService<T, TCreate, TUpdate, TQuery>
{
  protected api: Api;
  protected basePath: string;

  constructor(sendRequest: ISendRequest, basePath: string) {
    this.api = createApi(sendRequest);
    this.basePath = basePath;
  }

  list(query?: TQuery): Promise<Paginated<T>> {
    return this.api.list<T>(this.basePath, query);
  }

  getById(id: string): Promise<T> {
    return this.api.get<T>(`${this.basePath}/${id}`);
  }

  create(input: TCreate): Promise<T> {
    return this.api.post<T>(this.basePath, input);
  }

  update(id: string, input: TUpdate): Promise<T> {
    return this.api.patch<T>(`${this.basePath}/${id}`, input);
  }

  async remove(id: string): Promise<void> {
    await this.api.delete(`${this.basePath}/${id}`);
  }
}
