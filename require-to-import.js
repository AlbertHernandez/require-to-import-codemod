/**
 * Checks if an AST node represents a static require() call with a string literal.
 *
 * @param {Object} node - AST node to check
 * @returns {boolean} True if node is a static require() call
 *
 * @example
 * // ✅ Matches these patterns:
 * const fs = require('fs');
 * const { readFile } = require('fs/promises');
 *
 * // ❌ Does NOT match dynamic requires:
 * const mod = require(variableName);
 */
function isStaticRequireCall(node) {
    return (
        node?.type === 'CallExpression' &&
        node.callee.name === 'require' &&
        node.arguments[0]?.type === 'Literal'
    );
}

/**
 * Creates an ES module default import statement from a CommonJS require.
 *
 * @param {Object} j - jscodeshift API
 * @param {Object} identifierNode - AST node for the variable identifier
 * @param {string} moduleSpecifier - Module name/path to import from
 * @returns {Object} Default import AST node
 *
 * @example
 * // Transforms: const fs = require('fs');
 * // Into: import fs from 'fs';
 */
function createDefaultImportStatement(j, identifierNode, moduleSpecifier) {
    return j.importDeclaration(
        [j.importDefaultSpecifier(j.identifier(identifierNode.name))],
        j.literal(moduleSpecifier)
    );
}

/**
 * Creates an ES module named import statement from a CommonJS require with destructuring.
 *
 * @param {Object} j - jscodeshift API
 * @param {Object} destructuringPattern - AST node for the object destructuring pattern
 * @param {string} moduleSpecifier - Module name/path to import from
 * @returns {Object} Named import AST node
 *
 * @example
 * // Transforms: const { readFile, writeFile } = require('fs/promises');
 * // Into: import { readFile, writeFile } from 'fs/promises';
 */
function createNamedImportStatement(j, destructuringPattern, moduleSpecifier) {
    const importSpecifiers = destructuringPattern.properties
        .filter(
            prop => prop.type === 'Property' && prop.key.type === 'Identifier'
        )
        .map(prop => j.importSpecifier(j.identifier(prop.key.name)));

    return j.importDeclaration(importSpecifiers, j.literal(moduleSpecifier));
}

/**
 * Converts a require() variable declarator to the appropriate import statement.
 *
 * @param {Object} j - jscodeshift API
 * @param {Object} variableDeclarator - AST node for the variable declaration
 * @returns {Object|null} Import statement AST node, or null if conversion not possible
 *
 * @example
 * // Handles both default and named imports:
 * // const fs = require('fs') → import fs from 'fs'
 * // const { readFile } = require('fs') → import { readFile } from 'fs'
 */
function convertRequireToImport(j, variableDeclarator) {
    const moduleSpecifier = variableDeclarator.init.arguments[0].value;
    const leftHandSide = variableDeclarator.id;

    const isDefaultImport = leftHandSide.type === 'Identifier';
    const isNamedImport = leftHandSide.type === 'ObjectPattern';

    if (isDefaultImport) {
        return createDefaultImportStatement(j, leftHandSide, moduleSpecifier);
    }

    if (isNamedImport) {
        return createNamedImportStatement(j, leftHandSide, moduleSpecifier);
    }

    // Return null for unsupported patterns (e.g., array destructuring)
    return null;
}

/**
 * Codemod transformer to convert CommonJS require statements into ES module imports.
 *
 * @param {Object} fileInfo - File information including source code
 * @param {Object} api - jscodeshift API
 * @returns {string} Transformed source code
 *
 * Supported transformations:
 * - Default imports: const fs = require('fs') → import fs from 'fs'
 * - Named imports: const { readFile } = require('fs') → import { readFile } from 'fs'
 *
 * Ignores:
 * - Dynamic requires: require(variableName)
 * - Non-const declarations: let/var require statements
 */
module.exports = function transformer(fileInfo, api) {
    const j = api.jscodeshift;
    const sourceRoot = j(fileInfo.source);

    // Find all const declarations that might contain require() calls
    const constVariableDeclarations = sourceRoot
        .find(j.VariableDeclaration)
        .filter(path => path.value.kind === 'const');

    // Process each const declaration
    constVariableDeclarations.forEach(declarationPath => {
        declarationPath.value.declarations.forEach(variableDeclarator => {
            // Skip if not a static require() call
            if (!isStaticRequireCall(variableDeclarator.init)) return;

            // Convert to import statement
            const importStatement = convertRequireToImport(j, variableDeclarator);
            if (!importStatement) return;

            // Replace the entire const declaration with import
            j(declarationPath).replaceWith(importStatement);
        });
    });

    return sourceRoot.toSource({ quote: 'single' });
};
