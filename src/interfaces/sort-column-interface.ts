export interface SortColumn<T extends string> {
  direction: null | 'ASC' | 'asc' | 'desc' | 'DESC';
  field: T | null;
}
