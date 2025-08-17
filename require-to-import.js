/**
 * Codemod: Convert require() to import statements
 * Usage: jscodeshift -t require-to-import.js path/to/files
 */
module.exports = function transformer(fileInfo, api) {
    const j = api.jscodeshift;
    const root = j(fileInfo.source);
    let hasChanges = false;

    // Find const declarations using require()
    root
        .find(j.VariableDeclaration)
        .filter(path => path.value.kind === 'const')
        .forEach(path => {
            path.value.declarations.forEach(declarator => {
                if (
                    declarator.init?.type === 'CallExpression' &&
                    declarator.init.callee.name === 'require' &&
                    declarator.init.arguments[0]?.type === 'Literal'
                ) {
                    const moduleName = declarator.init.arguments[0].value;
                    const variableName = declarator.id;

                    let importStatement;

                    if (variableName.type === 'Identifier') {
                        // Default import: const fs = require('fs')
                        importStatement = j.importDeclaration(
                            [j.importDefaultSpecifier(j.identifier(variableName.name))],
                            j.literal(moduleName)
                        );
                    } else if (variableName.type === 'ObjectPattern') {
                        // Named imports: const { readFile } = require('fs/promises')
                        const specifiers = variableName.properties
                            .filter(prop => prop.type === 'Property' && prop.key.type === 'Identifier')
                            .map(prop => j.importSpecifier(j.identifier(prop.key.name)));

                        importStatement = j.importDeclaration(specifiers, j.literal(moduleName));
                    }

                    if (importStatement) {
                        j(path).replaceWith(importStatement);
                        hasChanges = true;
                    }
                }
            });
        });

    return hasChanges ? root.toSource({ quote: 'single' }) : null;
};
