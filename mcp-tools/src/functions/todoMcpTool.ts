import { app, InvocationContext, arg } from '@azure/functions';

// ToDo API を呼ぶ。URL とキーはコードに書かず、Azure の設定から読む
async function callTodoApi(path: string, method = 'GET', body?: string): Promise<string> {
    const res = await fetch(`${process.env.TODO_API_URL}${path}`, {
        method,
        body,
        headers: { 'x-functions-key': process.env.TODO_API_KEY ?? '', 'Content-Type': 'application/json' },
    });
    return res.ok ? await res.text() : `ToDo API のエラー（${res.status}）`;
}

// ツール1：一覧を取る
app.mcpTool('listTodos', {
    toolName: 'listTodos',
    description: 'ToDo の一覧を取得する。各 ToDo は id、タイトル、期限（due）、完了したか（done）を持つ。',
    toolProperties: {
        status: arg.string().describe('open なら未完了だけ、done なら完了だけ。省略すると全部').optional(),
    },
    handler: async (_args: unknown, context: InvocationContext): Promise<string> => {
        const { status } = (context.triggerMetadata.mcptoolargs ?? {}) as { status?: string };
        return callTodoApi(status ? `/todos?status=${encodeURIComponent(status)}` : '/todos');
    },
});

// ツール2：追加する
app.mcpTool('addTodo', {
    toolName: 'addTodo',
    description: 'ToDo を1件追加する。',
    toolProperties: {
        title: arg.string().describe('ToDo の内容'),
        due: arg.string().describe('期限。YYYY-MM-DD の形。なければ省略').optional(),
    },
    handler: async (_args: unknown, context: InvocationContext): Promise<string> => {
        const { title, due } = (context.triggerMetadata.mcptoolargs ?? {}) as { title?: string; due?: string };
        return callTodoApi('/todos', 'POST', JSON.stringify({ title, due }));
    },
});
