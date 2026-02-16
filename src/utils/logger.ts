import * as vscode from 'vscode';

let outputChannel: vscode.OutputChannel | undefined;

/**
 * Get or create the MiConvert output channel.
 */
function getChannel(): vscode.OutputChannel {
    if (!outputChannel) {
        outputChannel = vscode.window.createOutputChannel('MiConvert');
    }
    return outputChannel;
}

export function log(message: string): void {
    const timestamp = new Date().toLocaleTimeString();
    getChannel().appendLine(`[${timestamp}] ${message}`);
}

export function logError(message: string, error?: any): void {
    const timestamp = new Date().toLocaleTimeString();
    getChannel().appendLine(`[${timestamp}] ❌ ${message}`);
    if (error) {
        getChannel().appendLine(`  ${error.message || error}`);
    }
}

export function show(): void {
    getChannel().show();
}

export function dispose(): void {
    outputChannel?.dispose();
    outputChannel = undefined;
}
