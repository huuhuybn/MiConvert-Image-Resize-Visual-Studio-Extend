import * as vscode from 'vscode';
import * as path from 'path';

const IMAGE_EXTENSIONS = new Set([
    '.png', '.jpg', '.jpeg', '.webp', '.avif', '.svg', '.gif', '.bmp', '.ico',
]);

/**
 * Check if a filename has an image extension.
 */
export function isImageFile(filename: string): boolean {
    const ext = path.extname(filename).toLowerCase();
    return IMAGE_EXTENSIONS.has(ext);
}

/**
 * Get the output file path with suffix and optional new extension.
 */
export function getOutputPath(
    inputPath: string,
    suffix: string,
    newExt?: string
): string {
    const dir = path.dirname(inputPath);
    const base = path.basename(inputPath, path.extname(inputPath));
    const ext = newExt || path.extname(inputPath);
    return path.join(dir, `${base}${suffix}${ext}`);
}

/**
 * Format bytes to human-readable string.
 */
export function formatFileSize(bytes: number): string {
    if (bytes < 1024) { return `${bytes} B`; }
    if (bytes < 1024 * 1024) { return `${(bytes / 1024).toFixed(1)} KB`; }
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * Format milliseconds to human-readable duration.
 */
export function formatDuration(ms: number): string {
    if (ms < 1000) { return `${ms}ms`; }
    return `${(ms / 1000).toFixed(1)}s`;
}

/**
 * Get a typed configuration value.
 */
export function getConfig<T>(key: string): T {
    const config = vscode.workspace.getConfiguration('miconvert');
    return config.get<T>(key) as T;
}

/**
 * Get the target format extensions available for a source format.
 */
export function getAvailableFormats(sourceExt: string): Array<{ label: string; value: string }> {
    const ext = sourceExt.toLowerCase().replace('.', '');
    const formats: Array<{ label: string; value: string }> = [];

    if (ext !== 'jpg' && ext !== 'jpeg') {
        formats.push({ label: '$(file) JPG', value: 'jpg' });
    }
    if (ext !== 'png') {
        formats.push({ label: '$(file) PNG', value: 'png' });
    }
    if (ext !== 'webp') {
        formats.push({ label: '$(globe) WebP', value: 'webp' });
    }
    if (ext !== 'avif') {
        formats.push({ label: '$(zap) AVIF', value: 'avif' });
    }

    // SVG can only convert TO raster, not the other way
    if (ext === 'svg') {
        return [
            { label: '$(file) PNG', value: 'png' },
            { label: '$(globe) WebP', value: 'webp' },
            { label: '$(zap) AVIF', value: 'avif' },
        ];
    }

    return formats;
}
