"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.defaultGeneratorConfig = void 0;
/**
 * Default generator configuration.
 */
exports.defaultGeneratorConfig = {
    ignoredTypes: ['chore', 'ci'],
    includeNonConventional: true,
    typeLabels: {
        feat: 'Features',
        fix: 'Bug Fixes',
        docs: 'Documentation',
        style: 'Styling',
        refactor: 'Refactoring',
        perf: 'Performance',
        test: 'Tests',
        build: 'Build',
        ci: 'CI/CD',
        chore: 'Chores',
    },
};
