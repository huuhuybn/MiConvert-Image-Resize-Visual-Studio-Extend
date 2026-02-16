import * as vscode from 'vscode';
import * as path from 'path';
import { convertImage } from '../core/imageProcessor';
import { getOutputPath, formatFileSize, getAvailableFormats, getConfig } from '../utils/fileUtils';
import { addEntry } from '../utils/historyManager';
import { log, logError } from '../utils/logger';
import { showComparePanel } from '../webview/comparePanel';

export async function executeConvert(uri: vscode.Uri, extensionUri: vscode.Uri): Promise<void> {
    const inputPath = uri.fsPath;
    const sourceExt = path.extname(inputPath).toLowerCase();

    // Step 1: Pick target format
    const formats = getAvailableFormats(sourceExt);
    const formatPick = await vscode.window.showQuickPick(
        formats.map(f => ({ label: f.label, description: f.value.toUpperCase(), value: f.value })),
        { placeHolder: 'Select target format', title: 'MiConvert: Convert Image Format' }
    );
    if (!formatPick) { return; }

    const targetFormat = formatPick.value as 'png' | 'jpg' | 'webp' | 'avif';
    let quality: number | undefined;
    let backgroundColor: string | undefined;
    let lossless = false;

    // Step 2: Quality / options for lossy formats
    if (['jpg', 'webp', 'avif'].includes(targetFormat)) {
        const defaultQuality = getConfig<number>('defaultQuality') || 80;

        const qualityMode = await vscode.window.showQuickPick(
            [
                { label: `$(zap) Default (${defaultQuality}%)`, value: 'default' },
                { label: '$(settings-gear) Custom Quality', value: 'custom' },
                ...(targetFormat !== 'jpg' ? [{ label: '$(shield) Lossless', value: 'lossless' }] : []),
            ],
            { placeHolder: 'Select quality option', title: 'Quality Setting' }
        );
        if (!qualityMode) { return; }

        if (qualityMode.value === 'default') {
            quality = defaultQuality;
        } else if (qualityMode.value === 'custom') {
            const qInput = await vscode.window.showInputBox({
                prompt: 'Enter quality (1-100)',
                placeHolder: '80',
                value: String(defaultQuality),
                validateInput: (v) => {
                    const n = Number(v);
                    return isNaN(n) || n < 1 || n > 100 ? 'Enter a number between 1 and 100' : undefined;
                },
            });
            if (!qInput) { return; }
            quality = Number(qInput);
        } else if (qualityMode.value === 'lossless') {
            lossless = true;
        }
    }

    // Step 3: Background color for transparent → JPG
    if (targetFormat === 'jpg' && ['.png', '.webp', '.svg'].includes(sourceExt)) {
        const bgInput = await vscode.window.showInputBox({
            prompt: 'Background color for transparent areas (hex)',
            placeHolder: '#FFFFFF',
            value: '#FFFFFF',
        });
        if (!bgInput) { return; }
        backgroundColor = bgInput;
    }

    // Process
    await vscode.window.withProgress(
        {
            location: vscode.ProgressLocation.Notification,
            title: 'MiConvert',
            cancellable: false,
        },
        async (progress) => {
            progress.report({ message: `Converting to ${targetFormat.toUpperCase()}...` });

            try {
                const overwrite = getConfig<boolean>('overwriteOriginal');
                const suffix = getConfig<string>('outputSuffix') || '-converted';
                const newExt = '.' + (targetFormat === 'jpg' ? 'jpg' : targetFormat);
                const outputPath = overwrite
                    ? inputPath.replace(path.extname(inputPath), newExt)
                    : getOutputPath(inputPath, suffix, newExt);

                const result = await convertImage(inputPath, {
                    targetFormat,
                    quality,
                    lossless,
                    backgroundColor,
                    outputPath,
                });

                const savedPercent = result.inputSize > 0
                    ? Math.round(((result.inputSize - result.outputSize) / result.inputSize) * 100)
                    : 0;

                const msg = `✔ Converted to ${targetFormat.toUpperCase()} (${formatFileSize(result.inputSize)} → ${formatFileSize(result.outputSize)}, ${savedPercent}% ${savedPercent >= 0 ? 'saved' : 'larger'})`;
                log(msg);

                addEntry({
                    action: 'convert',
                    label: `Convert ${path.basename(inputPath)} → ${targetFormat.toUpperCase()}`,
                    params: { targetFormat, quality, lossless, backgroundColor },
                    inputFile: inputPath,
                    outputFile: outputPath,
                    inputSize: result.inputSize,
                    outputSize: result.outputSize,
                });

                // Show compare panel if enabled
                const showCompare = getConfig<boolean>('showCompareAfterConvert');
                if (showCompare) {
                    showComparePanel(extensionUri, {
                        originalPath: inputPath,
                        convertedPath: outputPath,
                        originalSize: result.inputSize,
                        convertedSize: result.outputSize,
                        originalDimensions: `${result.inputWidth}×${result.inputHeight}`,
                        convertedDimensions: `${result.outputWidth}×${result.outputHeight}`,
                        format: targetFormat.toUpperCase(),
                        savedPercent,
                    });
                }

                const action = await vscode.window.showInformationMessage(
                    msg,
                    'Open File',
                    'Compare'
                );
                if (action === 'Open File') {
                    await vscode.commands.executeCommand('vscode.open', vscode.Uri.file(outputPath));
                } else if (action === 'Compare') {
                    showComparePanel(extensionUri, {
                        originalPath: inputPath,
                        convertedPath: outputPath,
                        originalSize: result.inputSize,
                        convertedSize: result.outputSize,
                        originalDimensions: `${result.inputWidth}×${result.inputHeight}`,
                        convertedDimensions: `${result.outputWidth}×${result.outputHeight}`,
                        format: targetFormat.toUpperCase(),
                        savedPercent,
                    });
                }
            } catch (err: any) {
                logError('Convert failed', err);
                vscode.window.showErrorMessage(`MiConvert: Convert failed — ${err.message}`);
            }
        }
    );
}
