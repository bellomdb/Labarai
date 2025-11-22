import { defineMiddleware } from 'astro:middleware';
import { supabase } from './lib/supabase';

export const onRequest = defineMiddleware(async (context, next) => {
    const { url, request, redirect } = context;

    // 1. Protect /admin routes (except login)
    if (url.pathname.startsWith('/admin') && url.pathname !== '/admin' && url.pathname !== '/admin/login') {

        const token = context.cookies.get('sb-access-token')?.value;
        const refreshToken = context.cookies.get('sb-refresh-token')?.value;

        if (!token && !refreshToken) {
            return redirect('/admin');
        }

        const { data: { session }, error } = await supabase.auth.getSession();

        if (!session || error) {
            // Try to refresh? (Supabase client handles this usually, but server-side we might need to be explicit)
            // For now, just redirect to login
            return redirect('/admin');
        }
    }

    return next();
});
