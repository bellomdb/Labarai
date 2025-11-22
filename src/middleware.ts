import { defineMiddleware } from 'astro:middleware';
import { supabase } from './lib/supabase';

export const onRequest = defineMiddleware(async (context, next) => {
    const { url, request, redirect } = context;

    // 1. Protect /kwata, /api/kwata, and /api/agent routes (except login)
    if ((url.pathname.startsWith('/kwata') || url.pathname.startsWith('/api/kwata') || url.pathname.startsWith('/api/agent')) && url.pathname !== '/kwata' && url.pathname !== '/kwata/login') {

        const token = context.cookies.get('sb-access-token')?.value;
        const refreshToken = context.cookies.get('sb-refresh-token')?.value;

        if (!token) {
            return redirect('/kwata');
        }

        // Validate token and get user
        const { data: { user }, error } = await supabase.auth.getUser(token);

        if (!user || error) {
            return redirect('/kwata');
        }

        // Check user role in profiles table
        const { data: profile } = await supabase
            .from('profiles')
            .select('role')
            .eq('id', user.id)
            .single();

        if (!profile || (profile.role !== 'admin' && profile.role !== 'editor')) {
            // User is logged in but not an admin or editor
            return redirect('/');
        }
    }

    return next();
});
