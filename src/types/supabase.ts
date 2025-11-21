export type Json =
    | string
    | number
    | boolean
    | null
    | { [key: string]: Json | undefined }
    | Json[]

export interface Database {
    public: {
        Tables: {
            categories: {
                Row: {
                    id: string
                    name: string
                    slug: string
                    description: string | null
                    created_at: string
                }
                Insert: {
                    id?: string
                    name: string
                    slug: string
                    description?: string | null
                    created_at?: string
                }
                Update: {
                    id?: string
                    name?: string
                    slug?: string
                    description?: string | null
                    created_at?: string
                }
            }
            content_items: {
                Row: {
                    id: string
                    title: string
                    slug: string
                    type: 'news' | 'reference' | 'howto' | 'analysis' | 'biography' | 'place' | 'history' | 'culture'
                    summary: string | null
                    content: string | null
                    status: 'draft' | 'pending_review' | 'published' | 'rejected' | 'archived'
                    category_id: string | null
                    tags: string[] | null
                    author_id: string | null
                    author_name: string | null
                    audio_url: string | null
                    image_url: string | null
                    views: number
                    confidence_score: number | null
                    metadata: Json
                    created_at: string
                    updated_at: string
                    published_at: string | null
                }
                Insert: {
                    id?: string
                    title: string
                    slug: string
                    type: 'news' | 'reference' | 'howto' | 'analysis' | 'biography' | 'place' | 'history' | 'culture'
                    summary?: string | null
                    content?: string | null
                    status?: 'draft' | 'pending_review' | 'published' | 'rejected' | 'archived'
                    category_id?: string | null
                    tags?: string[] | null
                    author_id?: string | null
                    author_name?: string | null
                    audio_url?: string | null
                    image_url?: string | null
                    views?: number
                    confidence_score?: number | null
                    metadata?: Json
                    created_at?: string
                    updated_at?: string
                    published_at?: string | null
                }
                Update: {
                    id?: string
                    title?: string
                    slug?: string
                    type?: 'news' | 'reference' | 'howto' | 'analysis' | 'biography' | 'place' | 'history' | 'culture'
                    summary?: string | null
                    content?: string | null
                    status?: 'draft' | 'pending_review' | 'published' | 'rejected' | 'archived'
                    category_id?: string | null
                    tags?: string[] | null
                    author_id?: string | null
                    author_name?: string | null
                    audio_url?: string | null
                    image_url?: string | null
                    views?: number
                    confidence_score?: number | null
                    metadata?: Json
                    created_at?: string
                    updated_at?: string
                    published_at?: string | null
                }
            }
            profiles: {
                Row: {
                    id: string
                    email: string | null
                    full_name: string | null
                    avatar_url: string | null
                    role: string | null
                    created_at: string
                    updated_at: string
                }
                Insert: {
                    id: string
                    email?: string | null
                    full_name?: string | null
                    avatar_url?: string | null
                    role?: string | null
                    created_at?: string
                    updated_at?: string
                }
                Update: {
                    id?: string
                    email?: string | null
                    full_name?: string | null
                    avatar_url?: string | null
                    role?: string | null
                    created_at?: string
                    updated_at?: string
                }
            }
            system_settings: {
                Row: {
                    key: string
                    value: string
                    description: string | null
                    updated_at: string
                }
                Insert: {
                    key: string
                    value: string
                    description?: string | null
                    updated_at?: string
                }
                Update: {
                    key?: string
                    value?: string
                    description?: string | null
                    updated_at?: string
                }
            }
        }
        Views: {
            [_ in never]: never
        }
        Functions: {
            [_ in never]: never
        }
        Enums: {
            content_type: 'news' | 'reference' | 'howto' | 'analysis' | 'biography' | 'place' | 'history' | 'culture'
            content_status: 'draft' | 'pending_review' | 'published' | 'rejected' | 'archived'
            agent_action_status: 'success' | 'failure' | 'in_progress'
        }
    }
}
