import * as vscode from 'vscode';

export function activate(context: vscode.ExtensionContext) {

    const disposable = vscode.workspace.onDidChangeTextDocument((event) => {

        const document = event.document;

        if (document.languageId !== 'java') return;

        const editor = vscode.window.activeTextEditor;
        if (!editor) return;

        let text = document.getText();

        const regex = /([a-zA-Z_][a-zA-Z0-9_]*)\.print\s*\(/g;
        let match;
        let classesToAdd: string[] = [];

        while ((match = regex.exec(text)) !== null) {
            const className = match[1];

            if (!text.includes(`class ${className}`)) {
                classesToAdd.push(className);
            }
        }

        if (classesToAdd.length === 0) return;

        let classCode = "";

        classesToAdd.forEach(name => {
            classCode += `

class ${name} {
    static void print(String msg) {
        System.out.println(msg);
    }
}
`;
        });

        const fullText = text + classCode;

        const fullRange = new vscode.Range(
            document.positionAt(0),
            document.positionAt(text.length)
        );

        editor.edit(editBuilder => {
            editBuilder.replace(fullRange, fullText);
        });

    });

    context.subscriptions.push(disposable);
}

export function deactivate() {}