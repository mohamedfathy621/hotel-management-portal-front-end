export interface CommonNavaigationLink {
  name: string;
  url: string;
  icon: string;
  subLinks?: { name: string; url: string; icon: string }[];
}

export interface PaginationMetaData {
  page_index: number;
  page_size: number;
  total_count: number;
  total_pages: number;
}
