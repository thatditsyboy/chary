"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.injectEntry = injectEntry;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
/**
 * Primary marker: <!-- chary-unreleased -->
 * Fallback marker: ## Unreleased
 */
const PRIMARY_MARKER_RE = /<!--\s*chary-unreleased\s*-->/;
const FALLBACK_MARKER_RE = /^##\s+Unreleased\s*$/m;
/**
 * Injects `entry` into the changelog file at `changelogPath`.
 *
 * Insertion rules:
 *  1. If the file contains <!-- chary-unreleased -->, the entry is placed
 *     on the line immediately following that marker.
 *  2. Otherwise, if the file contains an `## Unreleased` header, the entry
 *     is placed on the line immediately following that header.
 *  3. If neither marker is present an error is thrown.
 *
 * The write is atomic: content is written to a sibling `.tmp` file first,
 * then renamed over the original so a mid-write failure cannot corrupt it.
 *
 * @param changelogPath - Absolute or relative path to CHANGELOG.md.
 * @param entry         - The text block to inject (no trailing newline required).
 */
function injectEntry(changelogPath, entry) {
    const resolvedPath = path.resolve(changelogPath);
    // ── 1. Read the file ────────────────────────────────────────────────────
    if (!fs.existsSync(resolvedPath)) {
        throw new Error(`CHANGELOG.md not found at ${resolvedPath}`);
    }
    const original = fs.readFileSync(resolvedPath, 'utf8');
    // ── 2. Detect line ending so we can preserve it ─────────────────────────
    const lineEnding = original.includes('\r\n') ? '\r\n' : '\n';
    // ── 3. Locate the injection point ───────────────────────────────────────
    let matchIndex = null;
    let matchLength = 0;
    const primaryMatch = PRIMARY_MARKER_RE.exec(original);
    if (primaryMatch !== null) {
        matchIndex = primaryMatch.index;
        matchLength = primaryMatch[0].length;
    }
    else {
        const fallbackMatch = FALLBACK_MARKER_RE.exec(original);
        if (fallbackMatch !== null) {
            matchIndex = fallbackMatch.index;
            matchLength = fallbackMatch[0].length;
        }
    }
    if (matchIndex === null) {
        throw new Error(`No injection point found in ${resolvedPath}. ` +
            `Add <!-- chary-unreleased --> or an '## Unreleased' header to your CHANGELOG.md`);
    }
    // ── 4. Find the end of the matched line (skip past the line ending) ──────
    const afterMarker = matchIndex + matchLength;
    let insertAt = afterMarker;
    // Advance past the line ending that follows the marker (\r\n or \n)
    if (original[insertAt] === '\r' && original[insertAt + 1] === '\n') {
        insertAt += 2;
    }
    else if (original[insertAt] === '\n') {
        insertAt += 1;
    }
    // ── 5. Splice the entry in ───────────────────────────────────────────────
    const before = original.slice(0, insertAt);
    const after = original.slice(insertAt);
    // Ensure the entry is surrounded by exactly one blank line on each side
    // (only add trailing newline if the entry doesn't already end with one)
    const normalizedEntry = entry.endsWith('\n') ? entry : entry + lineEnding;
    const injected = before + normalizedEntry + lineEnding + after;
    // ── 6. Atomic write ─────────────────────────────────────────────────────
    const tmpPath = resolvedPath + '.tmp';
    try {
        fs.writeFileSync(tmpPath, injected, 'utf8');
        fs.renameSync(tmpPath, resolvedPath);
    }
    catch (err) {
        // Clean up the temp file if it was created but rename failed
        try {
            if (fs.existsSync(tmpPath)) {
                fs.unlinkSync(tmpPath);
            }
        }
        catch {
            // best-effort cleanup; ignore secondary errors
        }
        throw err;
    }
}
