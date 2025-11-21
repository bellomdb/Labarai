export interface Category {
    id: string;
    name: string;
    slug: string;
    description?: string;
}

export interface ContentMetadata {
    // Mutane (People)
    role?: string;
    born?: string;
    died?: string;
    origin?: string;
    quote?: string;
    gender?: 'male' | 'female';
    timeline?: Array<{ year: string; event: string }>;

    // Wurare (Places)
    location?: string;
    established?: string;
    significance?: string;
    facts?: Array<{ label: string; value: string }>;

    // Tarihi (History)
    period?: string;
    date?: string;
    key_figures?: string[];
    outcome?: string;

    // Al'ada (Culture)
    practice_type?: string;
    region?: string;
    season?: string;
}

export interface Article {
    id: string;
    title: string;
    slug: string;
    type: 'news' | 'reference' | 'howto' | 'analysis' | 'biography' | 'place' | 'history' | 'culture';
    summary: string;
    content: string;
    status: 'draft' | 'pending_review' | 'published' | 'rejected' | 'archived';
    category_id?: string;
    categories?: Category; // Joined relation
    tags?: string[];
    author_id?: string;
    author_name?: string;
    image_url?: string;
    audio_url?: string;
    views: number;
    confidence_score?: number;
    metadata: ContentMetadata;
    created_at: string;
    updated_at: string;
    published_at?: string;
}

export interface SearchResult {
    title: string;
    url: string;
    type: string;
    summary?: string;
}
