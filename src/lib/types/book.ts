export interface Book {
  id: string;
  het_id: string | null;
  title: string;
  slug: string;
  image: string;
  attachment: string;
  description: string;
  published_year: string;
  class: string;
  level: string;
  writer: string;
  reviewer: string;
  translator: string;
  adapter: string;
  designer: string;
  cover_designer: string;
  ilustrator: string;
  editor: string;
  aligner: string | null;
  publisher: string;
  contributor: string | null;
  language: string;
  context: string;
  subject: string;
  format: string;
  isbn: string;
  curriculum: string;
  collation: string;
  type: string;
  edition: string;
  unit: string;
  status: string;
  category: string;
  book_type: string;
  version: string | null;
  price_zone_1: string;
  price_zone_2: string;
  price_zone_3: string;
  price_zone_4: string;
  price_zone_5A: string;
  price_zone_5B: string;
  created_at: string;
  updated_at: string | null;
  deleted_at: string | null;
}

export interface ApiResponse {
  status: string;
  results: Book[];
  totalSize: string;
}
