import type { ICrudService } from "./ICrudService";
import type { Attraction, AttractionInput, AttractionQuery } from "../../Models/Dining";

/** Places near a branch. Deleted together with their branch. */
export type IAttractionService = ICrudService<Attraction, AttractionInput, Partial<AttractionInput>, AttractionQuery>;
