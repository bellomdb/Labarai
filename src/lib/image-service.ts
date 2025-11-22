import { supabase } from './supabase';

export async function uploadImageFromUrl(imageUrl: string, slug: string): Promise<string | null> {
    try {
        if (!imageUrl) return null;

        console.log(`Downloading image: ${imageUrl}`);
        const response = await fetch(imageUrl);
        if (!response.ok) throw new Error(`Failed to fetch image: ${response.statusText}`);

        const blob = await response.blob();
        const buffer = await blob.arrayBuffer();

        // Determine extension
        const contentType = response.headers.get('content-type') || 'image/jpeg';
        let ext = 'jpg';
        if (contentType.includes('png')) ext = 'png';
        if (contentType.includes('webp')) ext = 'webp';
        if (contentType.includes('gif')) ext = 'gif';

        const fileName = `${slug}-${Date.now()}.${ext}`;
        const filePath = `public/${fileName}`;

        console.log(`Uploading to Supabase Storage: ${filePath}`);
        const { data, error } = await supabase
            .storage
            .from('content-images')
            .upload(filePath, buffer, {
                contentType: contentType,
                upsert: true
            });

        if (error) {
            console.error('Supabase Storage Upload Error:', error);
            return null;
        }

        const { data: publicUrlData } = supabase
            .storage
            .from('content-images')
            .getPublicUrl(filePath);

        return publicUrlData.publicUrl;

    } catch (err) {
        console.error('Image processing failed:', err);
        return null; // Fallback to null (or original URL if we wanted, but hotlinking is risky)
    }
}
