export class ApiResponse<T> {
  isSuccess: boolean;
  message: string;
  error: any;
  result: T;
}

export class PaginatedApiResponse<T> {
  currentPage: number;
  data: T[];
  pageSize: number;
  totalCount: number;
}
