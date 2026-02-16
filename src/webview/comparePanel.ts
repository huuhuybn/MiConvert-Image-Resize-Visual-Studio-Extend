import * as vscode from 'vscode';
import * as path from 'path';
import * as fs from 'fs';

export interface CompareData {
    originalPath: string;
    convertedPath: string;
    originalSize: number;
    convertedSize: number;
    originalDimensions: string;
    convertedDimensions: string;
    format: string;
    savedPercent: number;
}

let currentPanel: vscode.WebviewPanel | undefined;

export function showComparePanel(extensionUri: vscode.Uri, data: CompareData): void {
    if (currentPanel) {
        currentPanel.reveal(vscode.ViewColumn.Beside);
    } else {
        currentPanel = vscode.window.createWebviewPanel(
            'miconvertCompare',
            `MiConvert: Compare`,
            vscode.ViewColumn.Beside,
            {
                enableScripts: true,
                localResourceRoots: [
                    vscode.Uri.file(path.dirname(data.originalPath)),
                    vscode.Uri.file(path.dirname(data.convertedPath)),
                ],
            }
        );

        currentPanel.onDidDispose(() => {
            currentPanel = undefined;
        });
    }

    const originalUri = currentPanel.webview.asWebviewUri(vscode.Uri.file(data.originalPath));
    const convertedUri = currentPanel.webview.asWebviewUri(vscode.Uri.file(data.convertedPath));

    currentPanel.webview.html = getCompareHtml(
        originalUri.toString(),
        convertedUri.toString(),
        data
    );
}

function formatSize(bytes: number): string {
    if (bytes < 1024) { return `${bytes} B`; }
    if (bytes < 1024 * 1024) { return `${(bytes / 1024).toFixed(1)} KB`; }
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function getCompareHtml(originalSrc: string, convertedSrc: string, data: CompareData): string {
    return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>MiConvert Compare</title>
<style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
        font-family: var(--vscode-font-family, -apple-system, BlinkMacSystemFont, sans-serif);
        background: var(--vscode-editor-background, #1e1e1e);
        color: var(--vscode-editor-foreground, #d4d4d4);
        overflow: hidden;
        height: 100vh;
        display: flex;
        flex-direction: column;
    }

    /* Stats Bar */
    .stats-bar {
        display: flex;
        justify-content: space-around;
        align-items: center;
        padding: 12px 20px;
        background: var(--vscode-sideBar-background, #252526);
        border-bottom: 1px solid var(--vscode-panel-border, #404040);
        flex-shrink: 0;
    }
    .stat {
        text-align: center;
    }
    .stat-label {
        font-size: 10px;
        text-transform: uppercase;
        opacity: 0.6;
        letter-spacing: 1px;
        margin-bottom: 4px;
    }
    .stat-value {
        font-size: 18px;
        font-weight: 600;
    }
    .stat-value.saved {
        color: #4ec9b0;
    }
    .stat-value.format {
        color: #569cd6;
    }

    /* Compare Container */
    .compare-container {
        flex: 1;
        position: relative;
        overflow: hidden;
        cursor: col-resize;
    }
    .compare-image {
        position: absolute;
        top: 0; left: 0;
        width: 100%; height: 100%;
        object-fit: contain;
        pointer-events: none;
    }
    .compare-overlay {
        position: absolute;
        top: 0; left: 0;
        width: 50%; height: 100%;
        overflow: hidden;
    }
    .compare-overlay img {
        position: absolute;
        top: 0; left: 0;
        width: 200%; /* double to account for 50% container */
        max-width: none;
        height: 100%;
        object-fit: contain;
    }
    /* Slider line */
    .slider-line {
        position: absolute;
        top: 0;
        left: 50%;
        width: 3px;
        height: 100%;
        background: #007acc;
        transform: translateX(-50%);
        z-index: 10;
        pointer-events: none;
    }
    .slider-handle {
        position: absolute;
        top: 50%;
        left: 50%;
        width: 40px; height: 40px;
        background: #007acc;
        border-radius: 50%;
        transform: translate(-50%, -50%);
        z-index: 11;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 16px;
        color: white;
        pointer-events: none;
        box-shadow: 0 2px 8px rgba(0,0,0,0.4);
    }

    /* Labels */
    .label {
        position: absolute;
        top: 12px;
        padding: 4px 12px;
        border-radius: 4px;
        font-size: 11px;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 1px;
        z-index: 5;
        pointer-events: none;
    }
    .label-original {
        left: 12px;
        background: rgba(255,255,255,0.15);
    }
    .label-converted {
        right: 12px;
        background: rgba(78,201,176,0.25);
        color: #4ec9b0;
    }

    /* Footer */
    .footer {
        padding: 8px 20px;
        font-size: 11px;
        text-align: center;
        opacity: 0.4;
        background: var(--vscode-sideBar-background, #252526);
        border-top: 1px solid var(--vscode-panel-border, #404040);
        flex-shrink: 0;
    }
</style>
</head>
<body>
    <div class="stats-bar">
        <div class="stat">
            <div class="stat-label">Original</div>
            <div class="stat-value">${formatSize(data.originalSize)}</div>
        </div>
        <div class="stat">
            <div class="stat-label">→ ${data.format}</div>
            <div class="stat-value format">${formatSize(data.convertedSize)}</div>
        </div>
        <div class="stat">
            <div class="stat-label">Saved</div>
            <div class="stat-value saved">${data.savedPercent}%</div>
        </div>
        <div class="stat">
            <div class="stat-label">Resolution</div>
            <div class="stat-value">${data.convertedDimensions}</div>
        </div>
    </div>

    <div class="compare-container" id="compareContainer">
        <img class="compare-image" src="${convertedSrc}" alt="Converted" />
        <div class="compare-overlay" id="overlay">
            <img src="${originalSrc}" alt="Original" />
        </div>
        <div class="slider-line" id="sliderLine"></div>
        <div class="slider-handle" id="sliderHandle">⇔</div>
        <div class="label label-original">Original</div>
        <div class="label label-converted">${data.format}</div>
    </div>

    <div class="footer">Part of the MiConvert Developer Tools ecosystem</div>

<script>
(function() {
    const container = document.getElementById('compareContainer');
    const overlay = document.getElementById('overlay');
    const sliderLine = document.getElementById('sliderLine');
    const sliderHandle = document.getElementById('sliderHandle');
    let isDragging = false;

    function updateSlider(x) {
        const rect = container.getBoundingClientRect();
        let pct = ((x - rect.left) / rect.width) * 100;
        pct = Math.max(0, Math.min(100, pct));

        overlay.style.width = pct + '%';
        // Adjust inner image width to inverse of overlay width
        const innerImg = overlay.querySelector('img');
        if (innerImg && pct > 0) {
            innerImg.style.width = (100 / pct * 100) + '%';
        }
        sliderLine.style.left = pct + '%';
        sliderHandle.style.left = pct + '%';
    }

    container.addEventListener('mousedown', (e) => {
        isDragging = true;
        updateSlider(e.clientX);
    });

    document.addEventListener('mousemove', (e) => {
        if (isDragging) {
            updateSlider(e.clientX);
        }
    });

    document.addEventListener('mouseup', () => {
        isDragging = false;
    });

    container.addEventListener('touchstart', (e) => {
        isDragging = true;
        updateSlider(e.touches[0].clientX);
    });

    document.addEventListener('touchmove', (e) => {
        if (isDragging) {
            updateSlider(e.touches[0].clientX);
        }
    });

    document.addEventListener('touchend', () => {
        isDragging = false;
    });
})();
</script>
</body>
</html>`;
}
