import * as vscode from 'vscode';
import * as path from 'path';
import * as fs from 'fs';
import { encodeToBase64 } from '../core/base64Processor';
import { formatFileSize } from '../utils/fileUtils';
import { addEntry } from '../utils/historyManager';
import { log, logError } from '../utils/logger';

export async function executeEncode(uri: vscode.Uri): Promise<void> {
    const inputPath = uri.fsPath;

    // Step 1: Pick output method
    const outputMethod = await vscode.window.showQuickPick(
        [
            { label: '$(clippy) Copy to Clipboard', value: 'clipboard' },
            { label: '$(new-file) Create .txt File', value: 'file' },
            { label: '$(edit) Insert into Current Editor', value: 'editor' },
        ],
        { placeHolder: 'How to output Base64?', title: 'MiConvert: Encode to Base64' }
    );
    if (!outputMethod) { return; }

    await vscode.window.withProgress(
        {
            location: vscode.ProgressLocation.Notification,
            title: 'MiConvert',
            cancellable: false,
        },
        async (progress) => {
            progress.report({ message: 'Encoding to Base64...' });

            try {
                const base64 = encodeToBase64(inputPath);
                const fileSize = fs.statSync(inputPath).size;
                const base64Size = Buffer.byteLength(base64, 'utf-8');

                let msg = '';

                switch (outputMethod.value) {
                    case 'clipboard':
                        await vscode.env.clipboard.writeText(base64);
                        msg = `✔ Base64 copied to clipboard (${formatFileSize(fileSize)} → ${formatFileSize(base64Size)})`;
                        break;

                    case 'file': {
                        const outputPath = inputPath + '.base64.txt';
                        fs.writeFileSync(outputPath, base64, 'utf-8');
                        msg = `✔ Base64 saved to ${path.basename(outputPath)} (${formatFileSize(base64Size)})`;
                        break;
                    }

                    case 'editor': {
                        const editor = vscode.window.activeTextEditor;
                        if (editor) {
                            await editor.edit(editBuilder => {
                                editBuilder.insert(editor.selection.active, base64);
                            });
                            msg = `✔ Base64 inserted into editor (${formatFileSize(base64Size)})`;
                        } else {
                            // Open a new untitled document
                            const doc = await vscode.workspace.openTextDocument({
                                content: base64,
                                language: 'plaintext',
                            });
                            await vscode.window.showTextDocument(doc);
                            msg = `✔ Base64 opened in new editor (${formatFileSize(base64Size)})`;
                        }
                        break;
                    }
                }

                log(msg);

                addEntry({
                    action: 'encode',
                    label: `Encode ${path.basename(inputPath)} → Base64`,
                    params: { outputMethod: outputMethod.value },
                    inputFile: inputPath,
                    inputSize: fileSize,
                    outputSize: base64Size,
                });

                vscode.window.showInformationMessage(msg);
            } catch (err: any) {
                logError('Base64 encode failed', err);
                vscode.window.showErrorMessage(`MiConvert: Encode failed — ${err.message}`);
            }
        }
    );
}
