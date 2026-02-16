import * as vscode from 'vscode';
import * as path from 'path';
import { batchResize, batchConvert, BatchResult } from '../core/batchProcessor';
import { formatFileSize, formatDuration, getConfig, getAvailableFormats } from '../utils/fileUtils';
import { addEntry } from '../utils/historyManager';
import { log, logError } from '../utils/logger';

/**
 * Batch Resize command — triggered from folder context menu.
 */
export async function executeBatchResize(uri: vscode.Uri): Promise<void> {
    const folderPath = uri.fsPath;

    // Step 1: Pick resize mode
    const mode = await vscode.window.showQuickPick(
        [
            { label: '$(arrow-down) 25%', value: 'p25' },
            { label: '$(arrow-both) 50%', value: 'p50' },
            { label: '$(arrow-up) 75%', value: 'p75' },
            { label: '$(milestone) Max Dimension', description: 'Limit largest dimension', value: 'maxDimension' },
            { label: '$(text-size) Custom Width', value: 'width' },
        ],
        { placeHolder: 'Select resize option for all images', title: 'MiConvert: Batch Resize' }
    );
    if (!mode) { return; }

    let resizeMode: 'percentage' | 'width' | 'maxDimension' = 'percentage';
    let value = 50;

    if (mode.value === 'p25') { resizeMode = 'percentage'; value = 25; }
    else if (mode.value === 'p50') { resizeMode = 'percentage'; value = 50; }
    else if (mode.value === 'p75') { resizeMode = 'percentage'; value = 75; }
    else if (mode.value === 'maxDimension') {
        resizeMode = 'maxDimension';
        const input = await vscode.window.showInputBox({
            prompt: 'Enter maximum dimension in pixels',
            placeHolder: 'e.g. 1200',
            validateInput: (v) => isNaN(Number(v)) || Number(v) <= 0 ? 'Enter a positive number' : undefined,
        });
        if (!input) { return; }
        value = Number(input);
    } else if (mode.value === 'width') {
        resizeMode = 'width';
        const input = await vscode.window.showInputBox({
            prompt: 'Enter width in pixels',
            placeHolder: 'e.g. 800',
            validateInput: (v) => isNaN(Number(v)) || Number(v) <= 0 ? 'Enter a positive number' : undefined,
        });
        if (!input) { return; }
        value = Number(input);
    }

    // Process batch
    await vscode.window.withProgress(
        {
            location: vscode.ProgressLocation.Notification,
            title: 'MiConvert: Batch Resize',
            cancellable: false,
        },
        async (progress) => {
            try {
                const recursive = getConfig<boolean>('batchRecursive');
                const fitMode = getConfig<string>('defaultResizeMode') || 'contain';
                const maintainAR = getConfig<boolean>('maintainAspectRatio');

                const result = await batchResize(
                    folderPath,
                    { mode: resizeMode, value, fit: fitMode as any, maintainAspectRatio: maintainAR },
                    { recursive },
                    (current, total, file) => {
                        progress.report({
                            message: `Processing ${current}/${total}: ${file}`,
                            increment: (1 / total) * 100,
                        });
                    }
                );

                showBatchResult(result, 'resize');

                addEntry({
                    action: 'batch-resize',
                    label: `Batch Resize ${result.processedFiles} files in ${path.basename(folderPath)}`,
                    params: { mode: resizeMode, value, folder: folderPath },
                    inputSize: result.totalOriginalSize,
                    outputSize: result.totalNewSize,
                });
            } catch (err: any) {
                logError('Batch resize failed', err);
                vscode.window.showErrorMessage(`MiConvert: Batch resize failed — ${err.message}`);
            }
        }
    );
}

/**
 * Batch Convert command — triggered from folder context menu.
 */
export async function executeBatchConvert(uri: vscode.Uri): Promise<void> {
    const folderPath = uri.fsPath;

    // Step 1: Pick target format
    const formatPick = await vscode.window.showQuickPick(
        [
            { label: '$(globe) WebP', description: 'Modern web format, best compression', value: 'webp' },
            { label: '$(zap) AVIF', description: 'Next-gen format, smaller files', value: 'avif' },
            { label: '$(file) PNG', description: 'Lossless, transparent', value: 'png' },
            { label: '$(file) JPG', description: 'Universal, lossy', value: 'jpg' },
        ],
        { placeHolder: 'Select target format for all images', title: 'MiConvert: Batch Convert' }
    );
    if (!formatPick) { return; }

    const targetFormat = formatPick.value as 'png' | 'jpg' | 'webp' | 'avif';
    let quality: number | undefined;

    // Step 2: Quality for lossy formats
    if (['jpg', 'webp', 'avif'].includes(targetFormat)) {
        const defaultQuality = getConfig<number>('defaultQuality') || 80;
        const qInput = await vscode.window.showInputBox({
            prompt: `Quality for ${targetFormat.toUpperCase()} (1-100)`,
            placeHolder: String(defaultQuality),
            value: String(defaultQuality),
            validateInput: (v) => {
                const n = Number(v);
                return isNaN(n) || n < 1 || n > 100 ? 'Enter 1-100' : undefined;
            },
        });
        if (!qInput) { return; }
        quality = Number(qInput);
    }

    // Step 3: Filter options
    const filterPick = await vscode.window.showQuickPick(
        [
            { label: '$(files) All Image Files', value: 'all' },
            { label: '$(file) PNG Only', value: 'png' },
            { label: '$(file) JPG Only', value: 'jpg' },
        ],
        { placeHolder: 'Which files to process?', title: 'File Filter' }
    );
    if (!filterPick) { return; }

    const formatFilter = filterPick.value === 'all' ? undefined : [filterPick.value];

    // Process
    await vscode.window.withProgress(
        {
            location: vscode.ProgressLocation.Notification,
            title: 'MiConvert: Batch Convert',
            cancellable: false,
        },
        async (progress) => {
            try {
                const recursive = getConfig<boolean>('batchRecursive');

                const result = await batchConvert(
                    folderPath,
                    { targetFormat, quality },
                    { recursive, formatFilter },
                    (current, total, file) => {
                        progress.report({
                            message: `Processing ${current}/${total}: ${file}`,
                            increment: (1 / total) * 100,
                        });
                    }
                );

                showBatchResult(result, 'convert');

                addEntry({
                    action: 'batch-convert',
                    label: `Batch Convert ${result.processedFiles} files → ${targetFormat.toUpperCase()}`,
                    params: { targetFormat, quality, folder: folderPath, formatFilter },
                    inputSize: result.totalOriginalSize,
                    outputSize: result.totalNewSize,
                });
            } catch (err: any) {
                logError('Batch convert failed', err);
                vscode.window.showErrorMessage(`MiConvert: Batch convert failed — ${err.message}`);
            }
        }
    );
}

/**
 * Display batch result summary.
 */
function showBatchResult(result: BatchResult, type: string): void {
    const summary = [
        `✔ ${result.processedFiles} images ${type === 'resize' ? 'resized' : 'converted'}`,
        `Original: ${formatFileSize(result.totalOriginalSize)}`,
        `New: ${formatFileSize(result.totalNewSize)}`,
        `Saved: ${formatFileSize(result.savedSize)} (${result.savedPercent}%)`,
        `Time: ${formatDuration(result.durationMs)}`,
    ].join(' | ');

    log(summary);

    if (result.errors.length > 0) {
        log(`⚠ ${result.errors.length} errors:`);
        result.errors.forEach(e => log(`  • ${e.file}: ${e.error}`));
    }

    vscode.window.showInformationMessage(summary);
}
