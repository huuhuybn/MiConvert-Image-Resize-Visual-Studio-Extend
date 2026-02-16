import * as vscode from 'vscode';
import { getHistory, HistoryEntry, formatEntry } from '../utils/historyManager';
import { getPresets, Preset } from '../utils/presetManager';

type TreeItemType = 'action' | 'section' | 'history-entry' | 'preset-entry';

interface MiConvertTreeItem {
    type: TreeItemType;
    label: string;
    command?: string;
    icon?: string;
    description?: string;
    children?: MiConvertTreeItem[];
    historyEntry?: HistoryEntry;
    preset?: Preset;
}

export class ActivityBarProvider implements vscode.TreeDataProvider<MiConvertTreeItem> {
    private _onDidChangeTreeData = new vscode.EventEmitter<MiConvertTreeItem | undefined | void>();
    readonly onDidChangeTreeData = this._onDidChangeTreeData.event;

    refresh(): void {
        this._onDidChangeTreeData.fire();
    }

    getTreeItem(element: MiConvertTreeItem): vscode.TreeItem {
        const item = new vscode.TreeItem(
            element.label,
            element.children
                ? vscode.TreeItemCollapsibleState.Expanded
                : vscode.TreeItemCollapsibleState.None
        );

        if (element.icon) {
            item.iconPath = new vscode.ThemeIcon(element.icon);
        }

        if (element.description) {
            item.description = element.description;
        }

        if (element.command) {
            item.command = {
                command: element.command,
                title: element.label,
            };
        }

        // Context value for possible inline actions
        if (element.type === 'section') {
            item.contextValue = 'section';
        }

        return item;
    }

    getChildren(element?: MiConvertTreeItem): MiConvertTreeItem[] {
        if (!element) {
            return this.getRootItems();
        }
        return element.children || [];
    }

    private getRootItems(): MiConvertTreeItem[] {
        const items: MiConvertTreeItem[] = [];

        // Quick Actions
        items.push({
            type: 'section',
            label: '⚡ Quick Actions',
            icon: 'zap',
            children: [
                { type: 'action', label: 'Resize Image', command: 'miconvert.resizeImage', icon: 'arrow-both' },
                { type: 'action', label: 'Convert Format', command: 'miconvert.convertImage', icon: 'sync' },
                { type: 'action', label: 'Encode to Base64', command: 'miconvert.encodeBase64', icon: 'code' },
                { type: 'action', label: 'Decode Base64', command: 'miconvert.decodeBase64', icon: 'file-binary' },
                { type: 'action', label: 'Optimize SVG', command: 'miconvert.optimizeSvg', icon: 'edit' },
            ],
        });

        // Batch Tools
        items.push({
            type: 'section',
            label: '📦 Batch Tools',
            icon: 'files',
            children: [
                { type: 'action', label: 'Batch Resize', command: 'miconvert.batchResize', icon: 'arrow-both', description: 'Right-click folder' },
                { type: 'action', label: 'Batch Convert', command: 'miconvert.batchConvert', icon: 'sync', description: 'Right-click folder' },
            ],
        });

        // History
        const history = getHistory();
        const historyChildren: MiConvertTreeItem[] = history.slice(0, 20).map(entry => ({
            type: 'history-entry' as TreeItemType,
            label: entry.label,
            description: new Date(entry.timestamp).toLocaleTimeString(),
            icon: getIconForAction(entry.action),
            historyEntry: entry,
        }));

        if (historyChildren.length === 0) {
            historyChildren.push({
                type: 'action',
                label: 'No history yet',
                icon: 'info',
                description: 'Run a command to start',
            });
        }

        items.push({
            type: 'section',
            label: '📋 History',
            icon: 'history',
            children: historyChildren,
        });

        // Presets
        const presets = getPresets();
        const presetChildren: MiConvertTreeItem[] = presets.map(preset => ({
            type: 'preset-entry' as TreeItemType,
            label: preset.name,
            description: preset.action,
            icon: 'play',
            command: 'miconvert.runPreset',
            preset,
        }));

        if (presetChildren.length === 0) {
            presetChildren.push({
                type: 'action',
                label: 'No presets saved',
                icon: 'info',
                description: 'Save a preset after any operation',
            });
        }

        items.push({
            type: 'section',
            label: '⚙ Presets',
            icon: 'bookmark',
            children: presetChildren,
        });

        return items;
    }
}

function getIconForAction(action: string): string {
    switch (action) {
        case 'resize': return 'arrow-both';
        case 'convert': return 'sync';
        case 'encode': return 'code';
        case 'decode': return 'file-binary';
        case 'batch-resize': return 'files';
        case 'batch-convert': return 'files';
        case 'svg-optimize': return 'edit';
        default: return 'circle-outline';
    }
}
