export function calculateReadingTime(text: string): number {
    const wordsPerMinute = 200;
    const words = text.trim().split(/\s+/).length;
    return Math.ceil(words / wordsPerMinute);
}

export function formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString('ha-NG', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}
