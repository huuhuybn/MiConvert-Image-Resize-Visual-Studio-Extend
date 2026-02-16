import * as vscode from 'vscode';
import * as path from 'path';
import { resizeImage, getImageInfo } from '../core/imageProcessor';
import { getOutputPath, formatFileSize, getConfig } from '../utils/fileUtils';
import { addEntry } from '../utils/historyManager';
import { log, logError } from '../utils/logger';

export async function executeResize(uri: vscode.Uri): Promise<void> {
    const inputPath = uri.fsPath;

    // Step 1: QuickPick resize mode
    const mode = await vscode.window.showQuickPick(
        [
            { label: '$(arrow-down) 25%', description: 'Quarter size', value: 'p25' },
            { label: '$(arrow-both) 50%', description: 'Half size', value: 'p50' },
            { label: '$(arrow-up) 75%', description: 'Three-quarter size', value: 'p75' },
            { label: '$(text-size) Custom Width', description: 'Specify width in pixels', value: 'width' },
            { label: '$(text-size) Custom Height', description: 'Specify height in pixels', value: 'height' },
            { label: '$(screen-full) Custom W × H', description: 'Specify both dimensions', value: 'dimensions' },
            { label: '$(milestone) Max Dimension', description: 'Limit largest dimension', value: 'maxDimension' },
        ],
        { placeHolder: 'Select resize option', title: 'MiConvert: Resize Image' }
    );

    if (!mode) { return; }

    let percentage = 0;
    let widthPx = 0;
    let heightPx = 0;
    let resizeMode: 'percentage' | 'width' | 'height' | 'dimensions' | 'maxDimension' = 'percentage';

    if (mode.value === 'p25') {
        resizeMode = 'percentage'; percentage = 25;
    } else if (mode.value === 'p50') {
        resizeMode = 'percentage'; percentage = 50;
    } else if (mode.value === 'p75') {
        resizeMode = 'percentage'; percentage = 75;
    } else if (mode.value === 'width') {
        resizeMode = 'width';
        const input = await vscode.window.showInputBox({
            prompt: 'Enter width in pixels',
            placeHolder: 'e.g. 800',
            validateInput: (v) => isNaN(Number(v)) || Number(v) <= 0 ? 'Enter a positive number' : undefined,
        });
        if (!input) { return; }
        widthPx = Number(input);
    } else if (mode.value === 'height') {
        resizeMode = 'height';
        const input = await vscode.window.showInputBox({
            prompt: 'Enter height in pixels',
            placeHolder: 'e.g. 600',
            validateInput: (v) => isNaN(Number(v)) || Number(v) <= 0 ? 'Enter a positive number' : undefined,
        });
        if (!input) { return; }
        heightPx = Number(input);
    } else if (mode.value === 'dimensions') {
        resizeMode = 'dimensions';
        const wInput = await vscode.window.showInputBox({
            prompt: 'Enter width in pixels',
            placeHolder: 'e.g. 800',
            validateInput: (v) => isNaN(Number(v)) || Number(v) <= 0 ? 'Enter a positive number' : undefined,
        });
        if (!wInput) { return; }
        widthPx = Number(wInput);

        const hInput = await vscode.window.showInputBox({
            prompt: 'Enter height in pixels',
            placeHolder: 'e.g. 600',
            validateInput: (v) => isNaN(Number(v)) || Number(v) <= 0 ? 'Enter a positive number' : undefined,
        });
        if (!hInput) { return; }
        heightPx = Number(hInput);
    } else if (mode.value === 'maxDimension') {
        resizeMode = 'maxDimension';
        const input = await vscode.window.showInputBox({
            prompt: 'Enter maximum dimension in pixels',
            placeHolder: 'e.g. 1200',
            validateInput: (v) => isNaN(Number(v)) || Number(v) <= 0 ? 'Enter a positive number' : undefined,
        });
        if (!input) { return; }
        widthPx = Number(input);
    }

    // Process
    await vscode.window.withProgress(
        {
            location: vscode.ProgressLocation.Notification,
            title: 'MiConvert',
            cancellable: false,
        },
        async (progress) => {
            progress.report({ message: 'Resizing image...' });

            try {
                const overwrite = getConfig<boolean>('overwriteOriginal');
                const suffix = getConfig<string>('outputSuffix') || '-resized';
                const fitMode = getConfig<string>('defaultResizeMode') || 'contain';
                const maintainAR = getConfig<boolean>('maintainAspectRatio');

                const outputPath = overwrite ? inputPath : getOutputPath(inputPath, suffix);

                const value = resizeMode === 'percentage' ? percentage : widthPx;

                const result = await resizeImage(inputPath, {
                    mode: resizeMode,
                    value,
                    value2: heightPx || undefined,
                    fit: fitMode as any,
                    maintainAspectRatio: maintainAR,
                    outputPath,
                });

                const msg = `✔ Image resized successfully (${result.inputWidth}×${result.inputHeight} → ${result.outputWidth}×${result.outputHeight}) | ${formatFileSize(result.inputSize)} → ${formatFileSize(result.outputSize)}`;
                log(msg);

                addEntry({
                    action: 'resize',
                    label: `Resize ${path.basename(inputPath)} → ${result.outputWidth}×${result.outputHeight}`,
                    params: { mode: resizeMode, value, value2: heightPx },
                    inputFile: inputPath,
                    outputFile: outputPath,
                    inputSize: result.inputSize,
                    outputSize: result.outputSize,
                });

                const action = await vscode.window.showInformationMessage(
                    msg,
                    'Open File',
                    'Open Folder'
                );
                if (action === 'Open File') {
                    await vscode.commands.executeCommand('vscode.open', vscode.Uri.file(outputPath));
                } else if (action === 'Open Folder') {
                    await vscode.commands.executeCommand('revealFileInOS', vscode.Uri.file(outputPath));
                }
            } catch (err: any) {
                logError('Resize failed', err);
                vscode.window.showErrorMessage(`MiConvert: Resize failed — ${err.message}`);
            }
        }
    );
}
