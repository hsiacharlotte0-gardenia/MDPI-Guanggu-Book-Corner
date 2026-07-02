export interface Book {
  id: string;
  title: string;
  author: string;
  translator?: string;
  doubanUrl?: string;
  totalCopies: number;
  availableCopies: number;
  category: string;
  shelfLocation: string; // e.g. "A-1", "B-3"
  coverBg: string;       // Gradient classes for visual placeholder
  addedDate: string;
}

export interface BorrowLog {
  id: string;
  bookId: string;
  bookTitle: string;
  borrowerName: string;
  borrowerEmail: string;
  borrowDate: string;
  dueDate: string;
  returnDate?: string;
  status: 'borrowing' | 'returned';
}

export type DesignTemplate = 'academic' | 'cozy' | 'minimalist' | 'editorial';
