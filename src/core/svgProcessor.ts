/**
 * SVG Processor — lightweight inline SVG optimization.
 * No external dependency (no SVGO). Pure string-based processing.
 */

export interface SvgOptimizeResult {
    originalSize: number;
    optimizedSize: number;
    savedPercent: number;
    optimizedContent: string;
}

/**
 * Optimize SVG content by removing unnecessary data.
 */
export function optimizeSvg(svgContent: string): SvgOptimizeResult {
    const originalSize = Buffer.byteLength(svgContent, 'utf-8');
    let result = svgContent;

    // Remove XML declaration
    result = result.replace(/<\?xml[^?]*\?>\s*/gi, '');

    // Remove comments
    result = result.replace(/<!--[\s\S]*?-->/g, '');

    // Remove DOCTYPE
    result = result.replace(/<!DOCTYPE[^>]*>/gi, '');

    // Remove metadata elements
    result = result.replace(/<metadata[\s\S]*?<\/metadata>/gi, '');

    // Remove empty <defs> elements
    result = result.replace(/<defs\s*\/>/gi, '');
    result = result.replace(/<defs>\s*<\/defs>/gi, '');

    // Remove editor-specific attributes
    const editorAttrs = [
        'inkscape:[a-zA-Z-]+',
        'sodipodi:[a-zA-Z-]+',
        'xmlns:inkscape',
        'xmlns:sodipodi',
        'xmlns:dc',
        'xmlns:cc',
        'xmlns:rdf',
        'xmlns:sketch',
        'sketch:[a-zA-Z-]+',
        'data-name',
    ];
    for (const attr of editorAttrs) {
        const regex = new RegExp(`\\s+${attr}="[^"]*"`, 'gi');
        result = result.replace(regex, '');
    }

    // Remove empty groups
    result = result.replace(/<g\s*>\s*<\/g>/g, '');

    // Collapse multiple spaces
    result = result.replace(/\s{2,}/g, ' ');

    // Trim whitespace between tags
    result = result.replace(/>\s+</g, '><');

    // Remove trailing whitespace in tags
    result = result.replace(/\s+>/g, '>');
    result = result.replace(/\s+\/>/g, '/>');

    // Remove unnecessary semicolons in style attributes
    result = result.replace(/;"/g, '"');

    // Trim
    result = result.trim();

    const optimizedSize = Buffer.byteLength(result, 'utf-8');

    return {
        originalSize,
        optimizedSize,
        savedPercent: originalSize > 0
            ? Math.round(((originalSize - optimizedSize) / originalSize) * 100)
            : 0,
        optimizedContent: result,
    };
}
