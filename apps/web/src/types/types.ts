export type Grade =
  | 'A'
  | 'B'
  | 'C'
  | 'D'
  | 'E'
  | 'F'
  | 'G'
  | 'H'
  | 'I'
  | 'J'
  | 'K'
  | 'L'
  | 'M'
  | 'N'
  | 'O'
  | 'P'
  | 'Q'
  | 'R'
  | 'S';

export type Prize = {
  grade: Grade;
  name: string;
};

export type LastOne = {
  grade: 'LAST';
  name: string;
  isLastOne: true;
};

export type ClosedTicket = {
  id: number;
  opened: false;
  prize?: Prize;
};

export type OpenTicket = {
  id: number;
  opened: true;
  prize: Prize;
};

export type OpenedTicket = OpenTicket;

export type Ticket = ClosedTicket | OpenTicket;

export type LotteryResponse = {
  tickets: Ticket[];
  lastOne: LastOne;
};

export type ProductCatalogItem = {
  id: number;
  grade: Grade;
  name: string;
  qty: number;
  price: number;
  series: string;
  imageKey: string;
};

export type ProductCatalogResponse = {
  products: ProductCatalogItem[];
};

export type ApiResponse<T> = {
  status: number;
  message: string;
  data: T | null;
};
