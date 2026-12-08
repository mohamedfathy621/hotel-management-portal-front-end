import type { ICrudService } from "./ICrudService";
import type { Branch, BranchInput, BranchQuery } from "../../Models/Portal";

/** Branches. Delete fails (409) while the branch has rooms, reservations or restaurants. */
export type IBranchService = ICrudService<Branch, BranchInput, Partial<BranchInput>, BranchQuery>;
