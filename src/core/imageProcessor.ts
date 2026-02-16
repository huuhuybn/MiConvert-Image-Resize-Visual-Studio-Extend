import sharp from 'sharp';
import * as path from 'path';
import * as fs from 'fs';

export interface ProcessResult {
    inputPath: string;
    outputPath: string;
    inputSize: number;
    outputSize: number;
    inputWidth: number;
    inputHeight: number;
    outputWidth: number;
    outputHeight: number;
    format: string;
}

export interface ResizeOptions {
    mode: 'percentage' | 'width' | 'height' | 'dimensions' | 'maxDimension';
    value: number;
    value2?: number; // for W×H mode
    fit?: sharp.FitEnum[keyof sharp.FitEnum];
    maintainAspectRatio?: boolean;
    outputPath?: string;
}

export interface ConvertOptions {
    targetFormat: 'png' | 'jpg' | 'webp' | 'avif';
    quality?: number;
    lossless?: boolean;
    backgroundColor?: string;
    dpi?: number; // for SVG input
    outputPath?: string;
}

export interface ImageInfo {
    width: number;
    height: number;
    format: string;
    fileSize: number;
}

export async function getImageInfo(inputPath: string): Promise<ImageInfo> {
    const metadata = await sharp(inputPath).metadata();
    const stats = fs.statSync(inputPath);
    return {
        width: metadata.width || 0,
        height: metadata.height || 0,
        format: metadata.format || 'unknown',
        fileSize: stats.size,
    };
}

export async function resizeImage(inputPath: string, options: ResizeOptions): Promise<ProcessResult> {
    const info = await getImageInfo(inputPath);
    const inputSize = info.fileSize;

    let targetWidth: number | undefined;
    let targetHeight: number | undefined;

    switch (options.mode) {
        case 'percentage':
            targetWidth = Math.round(info.width * (options.value / 100));
            targetHeight = Math.round(info.height * (options.value / 100));
            break;
        case 'width':
            targetWidth = options.value;
            if (options.maintainAspectRatio !== false) {
                targetHeight = undefined; // Sharp auto-calculates
            }
            break;
        case 'height':
            targetHeight = options.value;
            if (options.maintainAspectRatio !== false) {
                targetWidth = undefined;
            }
            break;
        case 'dimensions':
            targetWidth = options.value;
            targetHeight = options.value2;
            break;
        case 'maxDimension':
            if (info.width >= info.height) {
                targetWidth = Math.min(options.value, info.width);
                targetHeight = undefined;
            } else {
                targetHeight = Math.min(options.value, info.height);
                targetWidth = undefined;
            }
            break;
    }

    const fit = options.fit || 'contain';
    const outputPath = options.outputPath || inputPath;

    const result = await sharp(inputPath)
        .resize(targetWidth, targetHeight, {
            fit: fit as keyof sharp.FitEnum,
            withoutEnlargement: true,
        })
        .toBuffer({ resolveWithObject: true });

    fs.writeFileSync(outputPath, result.data);
    const outputStats = fs.statSync(outputPath);

    return {
        inputPath,
        outputPath,
        inputSize,
        outputSize: outputStats.size,
        inputWidth: info.width,
        inputHeight: info.height,
        outputWidth: result.info.width,
        outputHeight: result.info.height,
        format: result.info.format,
    };
}

export async function convertImage(inputPath: string, options: ConvertOptions): Promise<ProcessResult> {
    const info = await getImageInfo(inputPath);
    const inputSize = info.fileSize;
    const ext = path.extname(inputPath).toLowerCase();
    const isSvg = ext === '.svg';

    let pipeline: sharp.Sharp;

    if (isSvg) {
        const density = options.dpi || 150;
        pipeline = sharp(inputPath, { density });
    } else {
        pipeline = sharp(inputPath);
    }

    // Apply background color for transparent → opaque conversions
    if (options.backgroundColor && (options.targetFormat === 'jpg')) {
        pipeline = pipeline.flatten({ background: options.backgroundColor });
    }

    switch (options.targetFormat) {
        case 'png':
            pipeline = pipeline.png();
            break;
        case 'jpg':
            pipeline = pipeline.jpeg({
                quality: options.quality ?? 80,
            });
            break;
        case 'webp':
            pipeline = pipeline.webp({
                quality: options.quality ?? 80,
                lossless: options.lossless ?? false,
            });
            break;
        case 'avif':
            pipeline = pipeline.avif({
                quality: options.quality ?? 80,
                lossless: options.lossless ?? false,
            });
            break;
    }

    const outputPath = options.outputPath || inputPath;
    const result = await pipeline.toBuffer({ resolveWithObject: true });

    fs.writeFileSync(outputPath, result.data);
    const outputStats = fs.statSync(outputPath);

    return {
        inputPath,
        outputPath,
        inputSize,
        outputSize: outputStats.size,
        inputWidth: info.width,
        inputHeight: info.height,
        outputWidth: result.info.width,
        outputHeight: result.info.height,
        format: options.targetFormat,
    };
}
