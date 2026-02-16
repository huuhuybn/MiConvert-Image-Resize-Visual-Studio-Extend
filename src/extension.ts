import * as vscode from 'vscode';
import * as path from 'path';
import { executeResize } from './commands/resizeCommand';
import { executeConvert } from './commands/convertCommand';
import { executeEncode } from './commands/encodeCommand';
import { executeDecode } from './commands/decodeCommand';
import { executeBatchResize, executeBatchConvert } from './commands/batchCommand';
import { executeSvgOptimize } from './commands/svgOptimizeCommand';
import { initHistory, getHistory, onHistoryChange } from './utils/historyManager';
import { initPresets, getPresets, savePreset, onPresetsChange } from './utils/presetManager';
import { ActivityBarProvider } from './views/activityBarProvider';
import { convertImage } from './core/imageProcessor';
import { optimizeSvg } from './core/svgProcessor';
import { log, dispose as disposeLogger } from './utils/logger';
import { getConfig, getOutputPath, isImageFile } from './utils/fileUtils';

export function activate(context: vscode.ExtensionContext) {
    log('MiConvert Image Tools activated');

    // Initialize managers
    initHistory(context);
    initPresets(context);

    // Register Activity Bar view
    const treeProvider = new ActivityBarProvider();
    vscode.window.registerTreeDataProvider('miconvertToolsView', treeProvider);

    // Refresh tree on data changes
    onHistoryChange(() => treeProvider.refresh());
    onPresetsChange(() => treeProvider.refresh());

    // ========== REGISTER COMMANDS ==========

    // 1. Resize Image
    context.subscriptions.push(
        vscode.commands.registerCommand('miconvert.resizeImage', async (uri?: vscode.Uri) => {
            if (!uri) {
                const fileUri = await pickImageFile();
                if (!fileUri) { return; }
                uri = fileUri;
            }
            await executeResize(uri);
        })
    );

    // 2. Convert Image Format
    context.subscriptions.push(
        vscode.commands.registerCommand('miconvert.convertImage', async (uri?: vscode.Uri) => {
            if (!uri) {
                const fileUri = await pickImageFile();
                if (!fileUri) { return; }
                uri = fileUri;
            }
            await executeConvert(uri, context.extensionUri);
        })
    );

    // 3. Encode to Base64
    context.subscriptions.push(
        vscode.commands.registerCommand('miconvert.encodeBase64', async (uri?: vscode.Uri) => {
            if (!uri) {
                const fileUri = await pickImageFile();
                if (!fileUri) { return; }
                uri = fileUri;
            }
            await executeEncode(uri);
        })
    );

    // 4. Decode Base64
    context.subscriptions.push(
        vscode.commands.registerCommand('miconvert.decodeBase64', async () => {
            await executeDecode();
        })
    );

    // 5. Batch Resize
    context.subscriptions.push(
        vscode.commands.registerCommand('miconvert.batchResize', async (uri?: vscode.Uri) => {
            if (!uri) {
                const folderUri = await pickFolder();
                if (!folderUri) { return; }
                uri = folderUri;
            }
            await executeBatchResize(uri);
        })
    );

    // 6. Batch Convert
    context.subscriptions.push(
        vscode.commands.registerCommand('miconvert.batchConvert', async (uri?: vscode.Uri) => {
            if (!uri) {
                const folderUri = await pickFolder();
                if (!folderUri) { return; }
                uri = folderUri;
            }
            await executeBatchConvert(uri);
        })
    );

    // 7. Optimize SVG
    context.subscriptions.push(
        vscode.commands.registerCommand('miconvert.optimizeSvg', async () => {
            await executeSvgOptimize();
        })
    );

    // 8. Show History
    context.subscriptions.push(
        vscode.commands.registerCommand('miconvert.showHistory', async () => {
            const history = getHistory();
            if (history.length === 0) {
                vscode.window.showInformationMessage('MiConvert: No history yet. Run a command first!');
                return;
            }

            const items = history.map(entry => ({
                label: entry.label,
                description: new Date(entry.timestamp).toLocaleString(),
                detail: entry.inputFile ? `Input: ${path.basename(entry.inputFile)}` : undefined,
                entry,
            }));

            const picked = await vscode.window.showQuickPick(items, {
                placeHolder: 'Select a history entry',
                title: 'MiConvert: History',
            });

            if (picked && picked.entry.outputFile) {
                await vscode.commands.executeCommand('vscode.open', vscode.Uri.file(picked.entry.outputFile));
            }
        })
    );

    // 9. Run Preset
    context.subscriptions.push(
        vscode.commands.registerCommand('miconvert.runPreset', async () => {
            const presets = getPresets();
            if (presets.length === 0) {
                vscode.window.showInformationMessage('MiConvert: No presets saved yet.');
                return;
            }

            const items = presets.map(preset => ({
                label: preset.name,
                description: preset.action,
                detail: JSON.stringify(preset.params),
                preset,
            }));

            const picked = await vscode.window.showQuickPick(items, {
                placeHolder: 'Select a preset to run',
                title: 'MiConvert: Run Preset',
            });

            if (!picked) { return; }

            // Run the preset based on action type
            const preset = picked.preset;
            switch (preset.action) {
                case 'resize': {
                    const fileUri = await pickImageFile();
                    if (fileUri) { await executeResize(fileUri); }
                    break;
                }
                case 'convert': {
                    const fileUri = await pickImageFile();
                    if (fileUri) { await executeConvert(fileUri, context.extensionUri); }
                    break;
                }
                case 'batch-resize': {
                    const folderUri = await pickFolder();
                    if (folderUri) { await executeBatchResize(folderUri); }
                    break;
                }
                case 'batch-convert': {
                    const folderUri = await pickFolder();
                    if (folderUri) { await executeBatchConvert(folderUri); }
                    break;
                }
                default:
                    vscode.window.showWarningMessage(`MiConvert: Unknown preset action "${preset.action}"`);
            }
        })
    );

    // ========== AUTO-OPTIMIZE ON SAVE ==========
    context.subscriptions.push(
        vscode.workspace.onDidSaveTextDocument(async (document) => {
            const autoOptimize = getConfig<boolean>('autoOptimizeOnSave');
            if (!autoOptimize) { return; }

            const filePath = document.fileName;

            // Auto-optimize SVG on save
            if (filePath.endsWith('.svg')) {
                const content = document.getText();
                if (content.includes('<svg')) {
                    const result = optimizeSvg(content);
                    if (result.savedPercent > 0) {
                        const editor = vscode.window.activeTextEditor;
                        if (editor && editor.document === document) {
                            const fullRange = new vscode.Range(
                                document.positionAt(0),
                                document.positionAt(content.length)
                            );
                            await editor.edit(editBuilder => {
                                editBuilder.replace(fullRange, result.optimizedContent);
                            });
                            await document.save();
                            log(`Auto-optimized SVG: ${path.basename(filePath)} (${result.savedPercent}% saved)`);
                        }
                    }
                }
            }
        })
    );

    // Auto-optimize images on save (for binary files, we watch file system)
    const imageWatcher = vscode.workspace.createFileSystemWatcher('**/*.png');
    context.subscriptions.push(
        imageWatcher.onDidChange(async (uri) => {
            const autoOptimize = getConfig<boolean>('autoOptimizeOnSave');
            if (!autoOptimize) { return; }

            try {
                const outputPath = getOutputPath(uri.fsPath, '', '.webp');
                await convertImage(uri.fsPath, {
                    targetFormat: 'webp',
                    quality: getConfig<number>('defaultQuality') || 80,
                    outputPath,
                });
                log(`Auto-converted PNG → WebP: ${path.basename(uri.fsPath)}`);
            } catch (err: any) {
                // Silently fail for auto-optimize
                log(`Auto-optimize failed for ${path.basename(uri.fsPath)}: ${err.message}`);
            }
        })
    );
    context.subscriptions.push(imageWatcher);
}

/**
 * Show a file picker filtered to image files.
 */
async function pickImageFile(): Promise<vscode.Uri | undefined> {
    const uris = await vscode.window.showOpenDialog({
        canSelectMany: false,
        filters: {
            'Images': ['png', 'jpg', 'jpeg', 'webp', 'avif', 'svg'],
        },
        title: 'Select an image file',
    });
    return uris?.[0];
}

/**
 * Show a folder picker.
 */
async function pickFolder(): Promise<vscode.Uri | undefined> {
    const uris = await vscode.window.showOpenDialog({
        canSelectMany: false,
        canSelectFiles: false,
        canSelectFolders: true,
        title: 'Select a folder with images',
    });
    return uris?.[0];
}

export function deactivate() {
    disposeLogger();
    log('MiConvert Image Tools deactivated');
}
