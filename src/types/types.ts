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

export type Ticket = {
  id: number;
  opened: boolean;
};

export type LastOne = {
  grade: 'LAST';
  name: string;
  isLastOne: true;
};
