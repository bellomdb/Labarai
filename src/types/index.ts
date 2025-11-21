export interface Category {
    id?: string;
    name: string;
    slug?: string;
}

export interface Article {
    id?: string;
    title: string;
    slug: string;
    summary: string;
    content?: string;
    image_url?: string | null;
    published_at: string;
    categories?: Category;
    author?: string;
    reading_time?: number;
}

export interface Person {
    name: string;
    role: string;
    slug: string;
    gender?: 'male' | 'female';
    imageUrl?: string;
    born?: string;
    died?: string;
    origin?: string;
    bio?: string;
    quote?: string;
    timeline?: { year: string; event: string }[];
}

export interface Place {
    name: string;
    title?: string;
    slug: string;
    location?: string;
    established?: string;
    significance?: string;
    description: string;
    excerpt?: string;
    imageUrl?: string;
    facts?: { label: string; value: string }[];
    category?: string;
    publishedAt?: string;
}

export interface SearchResult {
    title: string;
    url: string;
    type: 'Labarai' | 'Mutane' | 'Wurare' | 'Kamus';
}
