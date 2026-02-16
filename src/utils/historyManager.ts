import * as vscode from 'vscode';

export interface HistoryEntry {
    id: string;
    action: string; // 'resize' | 'convert' | 'encode' | 'decode' | 'batch-resize' | 'batch-convert' | 'svg-optimize'
    label: string;
    params: Record<string, any>;
    inputFile?: string;
    outputFile?: string;
    inputSize?: number;
    outputSize?: number;
    timestamp: number;
}

const MAX_HISTORY = 50;
const HISTORY_KEY = 'miconvert.history';

let context: vscode.ExtensionContext;
let onChangeCallback: (() => void) | undefined;

export function initHistory(ctx: vscode.ExtensionContext): void {
    context = ctx;
}

export function onHistoryChange(callback: () => void): void {
    onChangeCallback = callback;
}

export function addEntry(entry: Omit<HistoryEntry, 'id' | 'timestamp'>): void {
    const history = getHistory();
    const newEntry: HistoryEntry = {
        ...entry,
        id: `${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
        timestamp: Date.now(),
    };
    history.unshift(newEntry);

    // Keep only the last MAX_HISTORY entries
    if (history.length > MAX_HISTORY) {
        history.length = MAX_HISTORY;
    }

    context.globalState.update(HISTORY_KEY, history);
    onChangeCallback?.();
}

export function getHistory(): HistoryEntry[] {
    return context.globalState.get<HistoryEntry[]>(HISTORY_KEY, []);
}

export function clearHistory(): void {
    context.globalState.update(HISTORY_KEY, []);
    onChangeCallback?.();
}

export function getLastEntry(): HistoryEntry | undefined {
    const history = getHistory();
    return history[0];
}

/**
 * Format a history entry for display.
 */
export function formatEntry(entry: HistoryEntry): string {
    const time = new Date(entry.timestamp).toLocaleString();
    return `${entry.label} (${time})`;
}
