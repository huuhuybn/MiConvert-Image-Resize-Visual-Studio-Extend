import * as fs from 'fs';
import * as path from 'path';
import * as vscode from 'vscode';

/**
 * Encode a file to Base64 data URI string.
 */
export function encodeToBase64(filePath: string): string {
    const buffer = fs.readFileSync(filePath);
    const ext = path.extname(filePath).toLowerCase();
    const mimeMap: Record<string, string> = {
        '.png': 'image/png',
        '.jpg': 'image/jpeg',
        '.jpeg': 'image/jpeg',
        '.webp': 'image/webp',
        '.avif': 'image/avif',
        '.svg': 'image/svg+xml',
        '.gif': 'image/gif',
        '.bmp': 'image/bmp',
        '.ico': 'image/x-icon',
    };
    const mime = mimeMap[ext] || 'application/octet-stream';
    const base64 = buffer.toString('base64');
    return `data:${mime};base64,${base64}`;
}

/**
 * Decode a Base64 string (with or without data URI prefix) to a file.
 */
export function decodeBase64(base64String: string, outputPath: string): { fileSize: number } {
    // Strip data URI prefix if present
    let raw = base64String;
    const dataUriMatch = raw.match(/^data:[^;]+;base64,(.+)$/s);
    if (dataUriMatch) {
        raw = dataUriMatch[1];
    }

    // Remove whitespace and newlines
    raw = raw.replace(/\s/g, '');

    const buffer = Buffer.from(raw, 'base64');
    fs.writeFileSync(outputPath, buffer);

    return { fileSize: buffer.length };
}

/**
 * Detect Base64-encoded image data in text.
 * Returns the first match or null.
 */
export function detectBase64InText(text: string): string | null {
    // Match data URI pattern
    const dataUriRegex = /data:image\/[a-zA-Z+]+;base64,[A-Za-z0-9+/=\s]{100,}/;
    const match = text.match(dataUriRegex);
    if (match) {
        return match[0];
    }

    // Match raw base64 (at least 100 chars of valid base64)
    const rawRegex = /[A-Za-z0-9+/]{100,}={0,2}/;
    const rawMatch = text.match(rawRegex);
    if (rawMatch) {
        return rawMatch[0];
    }

    return null;
}

/**
 * Guess the image format from base64 header bytes.
 */
export function guessFormatFromBase64(base64String: string): string {
    let raw = base64String;
    const dataUriMatch = raw.match(/^data:image\/([a-zA-Z+]+);base64,/);
    if (dataUriMatch) {
        const mime = dataUriMatch[1];
        if (mime === 'jpeg') { return 'jpg'; }
        if (mime === 'svg+xml') { return 'svg'; }
        return mime;
    }
    // Fallback: check magic bytes
    raw = raw.replace(/^data:[^;]+;base64,/, '').replace(/\s/g, '');
    const bytes = Buffer.from(raw.substring(0, 16), 'base64');
    if (bytes[0] === 0x89 && bytes[1] === 0x50) { return 'png'; }
    if (bytes[0] === 0xFF && bytes[1] === 0xD8) { return 'jpg'; }
    if (bytes[0] === 0x52 && bytes[1] === 0x49) { return 'webp'; } // RIFF
    return 'png'; // default
}
