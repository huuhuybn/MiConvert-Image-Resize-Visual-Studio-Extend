import * as fs from 'fs';
import * as path from 'path';
import { resizeImage, convertImage, ProcessResult, ResizeOptions, ConvertOptions } from './imageProcessor';
import { isImageFile } from '../utils/fileUtils';

export interface BatchResult {
    totalFiles: number;
    processedFiles: number;
    totalOriginalSize: number;
    totalNewSize: number;
    savedSize: number;
    savedPercent: number;
    errors: Array<{ file: string; error: string }>;
    results: ProcessResult[];
    durationMs: number;
}

export interface BatchOptions {
    recursive: boolean;
    formatFilter?: string[]; // e.g. ['png', 'jpg']
    skipBelowBytes?: number; // skip files smaller than this
    outputFolder?: string; // optional separate output folder
}

/**
 * Scan a folder for image files.
 */
export function scanFolder(folderPath: string, recursive: boolean, formatFilter?: string[]): string[] {
    const results: string[] = [];

    function walk(dir: string) {
        const entries = fs.readdirSync(dir, { withFileTypes: true });
        for (const entry of entries) {
            const fullPath = path.join(dir, entry.name);
            if (entry.isDirectory() && recursive) {
                walk(fullPath);
            } else if (entry.isFile() && isImageFile(entry.name)) {
                if (formatFilter && formatFilter.length > 0) {
                    const ext = path.extname(entry.name).toLowerCase().replace('.', '');
                    const normalizedExt = ext === 'jpeg' ? 'jpg' : ext;
                    if (!formatFilter.includes(normalizedExt)) {
                        continue;
                    }
                }
                results.push(fullPath);
            }
        }
    }

    walk(folderPath);
    return results;
}

/**
 * Batch resize all images in a folder.
 */
export async function batchResize(
    folderPath: string,
    resizeOptions: Omit<ResizeOptions, 'outputPath'>,
    batchOptions: BatchOptions,
    progressCallback?: (current: number, total: number, file: string) => void
): Promise<BatchResult> {
    const startTime = Date.now();
    const files = scanFolder(folderPath, batchOptions.recursive, batchOptions.formatFilter);
    const result: BatchResult = {
        totalFiles: files.length,
        processedFiles: 0,
        totalOriginalSize: 0,
        totalNewSize: 0,
        savedSize: 0,
        savedPercent: 0,
        errors: [],
        results: [],
        durationMs: 0,
    };

    for (let i = 0; i < files.length; i++) {
        const file = files[i];
        progressCallback?.(i + 1, files.length, path.basename(file));

        try {
            const stats = fs.statSync(file);
            if (batchOptions.skipBelowBytes && stats.size < batchOptions.skipBelowBytes) {
                continue;
            }

            const outputPath = getOutputFilePath(file, batchOptions.outputFolder, '-resized');
            const processResult = await resizeImage(file, {
                ...resizeOptions,
                outputPath,
            });

            result.totalOriginalSize += processResult.inputSize;
            result.totalNewSize += processResult.outputSize;
            result.processedFiles++;
            result.results.push(processResult);
        } catch (err: any) {
            result.errors.push({ file, error: err.message || String(err) });
        }
    }

    result.savedSize = result.totalOriginalSize - result.totalNewSize;
    result.savedPercent = result.totalOriginalSize > 0
        ? Math.round((result.savedSize / result.totalOriginalSize) * 100)
        : 0;
    result.durationMs = Date.now() - startTime;

    return result;
}

/**
 * Batch convert all images in a folder.
 */
export async function batchConvert(
    folderPath: string,
    convertOptions: Omit<ConvertOptions, 'outputPath'>,
    batchOptions: BatchOptions,
    progressCallback?: (current: number, total: number, file: string) => void
): Promise<BatchResult> {
    const startTime = Date.now();
    const files = scanFolder(folderPath, batchOptions.recursive, batchOptions.formatFilter);
    const result: BatchResult = {
        totalFiles: files.length,
        processedFiles: 0,
        totalOriginalSize: 0,
        totalNewSize: 0,
        savedSize: 0,
        savedPercent: 0,
        errors: [],
        results: [],
        durationMs: 0,
    };

    for (let i = 0; i < files.length; i++) {
        const file = files[i];
        progressCallback?.(i + 1, files.length, path.basename(file));

        try {
            const stats = fs.statSync(file);
            if (batchOptions.skipBelowBytes && stats.size < batchOptions.skipBelowBytes) {
                continue;
            }

            const ext = '.' + convertOptions.targetFormat;
            const outputPath = getOutputFilePath(file, batchOptions.outputFolder, '-converted', ext);
            const processResult = await convertImage(file, {
                ...convertOptions,
                outputPath,
            });

            result.totalOriginalSize += processResult.inputSize;
            result.totalNewSize += processResult.outputSize;
            result.processedFiles++;
            result.results.push(processResult);
        } catch (err: any) {
            result.errors.push({ file, error: err.message || String(err) });
        }
    }

    result.savedSize = result.totalOriginalSize - result.totalNewSize;
    result.savedPercent = result.totalOriginalSize > 0
        ? Math.round((result.savedSize / result.totalOriginalSize) * 100)
        : 0;
    result.durationMs = Date.now() - startTime;

    return result;
}

/**
 * Compute the output file path for batch operations.
 */
function getOutputFilePath(
    inputPath: string,
    outputFolder: string | undefined,
    suffix: string,
    newExt?: string
): string {
    const dir = outputFolder || path.dirname(inputPath);
    const ext = newExt || path.extname(inputPath);
    const base = path.basename(inputPath, path.extname(inputPath));

    if (outputFolder && !fs.existsSync(outputFolder)) {
        fs.mkdirSync(outputFolder, { recursive: true });
    }

    return path.join(dir, `${base}${suffix}${ext}`);
}
