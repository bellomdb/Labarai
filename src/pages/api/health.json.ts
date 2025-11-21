import { supabase } from '../../lib/supabase';

export async function GET() {
    try {
        // 1. Check connection
        const { data, error } = await supabase.from('content_items').select('count', { count: 'exact', head: true });

        if (error) {
            return new Response(JSON.stringify({
                status: 'error',
                message: 'Supabase connection failed',
                details: error.message
            }), { status: 500 });
        }

        // 2. Check for recent content
        const { data: recent } = await supabase
            .from('content_items')
            .select('title, created_at')
            .order('created_at', { ascending: false })
            .limit(5);

        return new Response(JSON.stringify({
            status: 'ok',
            message: 'Supabase is connected',
            item_count: data, // The count from step 1
            recent_items: recent
        }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
        });

    } catch (e) {
        return new Response(JSON.stringify({
            status: 'error',
            message: 'Internal Server Error',
            details: e.toString()
        }), { status: 500 });
    }
}
