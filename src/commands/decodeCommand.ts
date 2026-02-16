import * as vscode from 'vscode';
import * as path from 'path';
import { decodeBase64, detectBase64InText, guessFormatFromBase64 } from '../core/base64Processor';
import { formatFileSize } from '../utils/fileUtils';
import { addEntry } from '../utils/historyManager';
import { log, logError } from '../utils/logger';

export async function executeDecode(): Promise<void> {
    // Step 1: Get base64 content
    let base64Content: string | null = null;

    const editor = vscode.window.activeTextEditor;
    if (editor) {
        // Check if there's a selection
        const selection = editor.selection;
        if (!selection.isEmpty) {
            base64Content = editor.document.getText(selection);
        } else {
            // Try to detect in the whole document
            const fullText = editor.document.getText();
            base64Content = detectBase64InText(fullText);
        }
    }

    if (!base64Content) {
        // Ask user to paste
        const input = await vscode.window.showInputBox({
            prompt: 'Paste Base64 string (with or without data URI prefix)',
            placeHolder: 'data:image/png;base64,iVBORw0KGgo...',
            ignoreFocusOut: true,
        });
        if (!input) { return; }
        base64Content = input;
    }

    // Step 2: Guess format and let user pick
    const guessedFormat = guessFormatFromBase64(base64Content);
    const formatPick = await vscode.window.showQuickPick(
        [
            { label: '$(file) PNG', value: 'png', description: guessedFormat === 'png' ? '(detected)' : '' },
            { label: '$(file) JPG', value: 'jpg', description: guessedFormat === 'jpg' ? '(detected)' : '' },
            { label: '$(globe) WebP', value: 'webp', description: guessedFormat === 'webp' ? '(detected)' : '' },
        ],
        { placeHolder: 'Select output format', title: 'MiConvert: Decode Base64' }
    );
    if (!formatPick) { return; }

    // Step 3: Save dialog
    const saveUri = await vscode.window.showSaveDialog({
        defaultUri: vscode.Uri.file(`decoded-image.${formatPick.value}`),
        filters: {
            'Images': [formatPick.value],
        },
    });
    if (!saveUri) { return; }

    await vscode.window.withProgress(
        {
            location: vscode.ProgressLocation.Notification,
            title: 'MiConvert',
            cancellable: false,
        },
        async (progress) => {
            progress.report({ message: 'Decoding Base64...' });

            try {
                const result = decodeBase64(base64Content!, saveUri.fsPath);

                const msg = `✔ Decoded to ${path.basename(saveUri.fsPath)} (${formatFileSize(result.fileSize)})`;
                log(msg);

                addEntry({
                    action: 'decode',
                    label: `Decode Base64 → ${path.basename(saveUri.fsPath)}`,
                    params: { format: formatPick.value },
                    outputFile: saveUri.fsPath,
                    outputSize: result.fileSize,
                });

                const action = await vscode.window.showInformationMessage(
                    msg,
                    'Open File'
                );
                if (action === 'Open File') {
                    await vscode.commands.executeCommand('vscode.open', saveUri);
                }
            } catch (err: any) {
                logError('Base64 decode failed', err);
                vscode.window.showErrorMessage(`MiConvert: Decode failed — ${err.message}`);
            }
        }
    );
}
