import * as vscode from 'vscode';
import { optimizeSvg } from '../core/svgProcessor';
import { formatFileSize } from '../utils/fileUtils';
import { addEntry } from '../utils/historyManager';
import { log, logError } from '../utils/logger';

export async function executeSvgOptimize(): Promise<void> {
    const editor = vscode.window.activeTextEditor;
    if (!editor) {
        vscode.window.showWarningMessage('MiConvert: No active editor. Open an SVG file first.');
        return;
    }

    const document = editor.document;
    const languageId = document.languageId;
    const fileName = document.fileName;

    // Check if it's an SVG file
    if (!fileName.endsWith('.svg') && languageId !== 'xml' && languageId !== 'svg') {
        vscode.window.showWarningMessage('MiConvert: Current file does not appear to be an SVG.');
        return;
    }

    const originalContent = document.getText();

    // Check if it looks like SVG
    if (!originalContent.includes('<svg')) {
        vscode.window.showWarningMessage('MiConvert: No <svg> element found in current file.');
        return;
    }

    await vscode.window.withProgress(
        {
            location: vscode.ProgressLocation.Notification,
            title: 'MiConvert',
            cancellable: false,
        },
        async (progress) => {
            progress.report({ message: 'Optimizing SVG...' });

            try {
                const result = optimizeSvg(originalContent);

                if (result.savedPercent <= 0) {
                    vscode.window.showInformationMessage('✔ SVG is already optimized. No changes needed.');
                    return;
                }

                // Replace content in editor
                const fullRange = new vscode.Range(
                    document.positionAt(0),
                    document.positionAt(originalContent.length)
                );

                await editor.edit(editBuilder => {
                    editBuilder.replace(fullRange, result.optimizedContent);
                });

                const msg = `✔ SVG optimized (${formatFileSize(result.originalSize)} → ${formatFileSize(result.optimizedSize)}, ${result.savedPercent}% saved)`;
                log(msg);

                addEntry({
                    action: 'svg-optimize',
                    label: `Optimize SVG ${document.fileName}`,
                    params: {},
                    inputFile: document.fileName,
                    inputSize: result.originalSize,
                    outputSize: result.optimizedSize,
                });

                vscode.window.showInformationMessage(msg);
            } catch (err: any) {
                logError('SVG optimize failed', err);
                vscode.window.showErrorMessage(`MiConvert: SVG optimization failed — ${err.message}`);
            }
        }
    );
}
