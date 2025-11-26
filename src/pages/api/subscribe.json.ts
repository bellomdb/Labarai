import { supabase } from '../../lib/supabase';
import type { APIRoute } from 'astro';
import { z } from 'zod';

const subscribeSchema = z.object({
    email: z.string().email()
});

export const POST: APIRoute = async ({ request }) => {
    try {
        const body = await request.json();
        const validation = subscribeSchema.safeParse(body);

        if (!validation.success) {
            return new Response(JSON.stringify({
                error: 'Invalid email address',
                details: validation.error.flatten()
            }), {
                status: 400,
                headers: { 'Content-Type': 'application/json' }
            });
        }

        const { email } = validation.data;

        const { error } = await supabase
            .from('subscribers')
            .insert({ email });

        if (error) {
            // Handle duplicate email error (Postgres code 23505)
            if (error.code === '23505') {
                return new Response(JSON.stringify({
                    message: 'You are already subscribed!'
                }), {
                    status: 200, // Treat as success for UX
                    headers: { 'Content-Type': 'application/json' }
                });
            }

            return new Response(JSON.stringify({ error: error.message }), {
                status: 500,
                headers: { 'Content-Type': 'application/json' }
            });
        }

        return new Response(JSON.stringify({
            message: 'Successfully subscribed!'
        }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
        });

    } catch (e) {
        return new Response(JSON.stringify({ error: 'Internal Server Error' }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
}
