import * as vscode from 'vscode';

export interface Preset {
    id: string;
    name: string;
    action: string; // 'resize' | 'convert' | 'batch-resize' | 'batch-convert'
    params: Record<string, any>;
    createdAt: number;
}

const PRESETS_KEY = 'miconvert.presets';

let context: vscode.ExtensionContext;
let onChangeCallback: (() => void) | undefined;

export function initPresets(ctx: vscode.ExtensionContext): void {
    context = ctx;
}

export function onPresetsChange(callback: () => void): void {
    onChangeCallback = callback;
}

export function savePreset(name: string, action: string, params: Record<string, any>): Preset {
    const presets = getPresets();
    const preset: Preset = {
        id: `${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
        name,
        action,
        params,
        createdAt: Date.now(),
    };
    presets.push(preset);
    context.globalState.update(PRESETS_KEY, presets);
    onChangeCallback?.();
    return preset;
}

export function getPresets(): Preset[] {
    return context.globalState.get<Preset[]>(PRESETS_KEY, []);
}

export function deletePreset(id: string): void {
    const presets = getPresets().filter(p => p.id !== id);
    context.globalState.update(PRESETS_KEY, presets);
    onChangeCallback?.();
}

export function exportPresets(): string {
    const presets = getPresets();
    return JSON.stringify(presets, null, 2);
}

export function importPresets(json: string): number {
    try {
        const imported = JSON.parse(json) as Preset[];
        if (!Array.isArray(imported)) { throw new Error('Invalid format'); }

        const existing = getPresets();
        const existingIds = new Set(existing.map(p => p.id));
        let added = 0;

        for (const preset of imported) {
            if (!existingIds.has(preset.id)) {
                existing.push(preset);
                added++;
            }
        }

        context.globalState.update(PRESETS_KEY, existing);
        onChangeCallback?.();
        return added;
    } catch {
        throw new Error('Invalid preset JSON format');
    }
}
