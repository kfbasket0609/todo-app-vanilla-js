/**
 * Todoデータモデルとビジネスロジック
 */

class TodoList {
    constructor() {
        this.todos = [];
    }

    /**
     * タイトルのバリデーション
     * @param {string} title - 検証するタイトル
     * @returns {boolean} - バリデーション結果
     */
    validateTitle(title) {
        if (typeof title !== 'string') {
            return false;
        }

        const trimmed = title.trim();
        return trimmed.length > 0 && trimmed.length <= 500;
    }

    /**
     * 新しいTodoを追加
     * @param {string} title - Todoのタイトル
     * @returns {Object|null} - 作成されたTodoオブジェクト、またはnull
     */
    addTodo(title) {
        if (!this.validateTitle(title)) {
            console.error('Invalid todo title');
            return null;
        }

        const trimmedTitle = title.trim();
        const now = Date.now();
        const todo = {
            id: `todo_${now}`,
            title: trimmedTitle,
            completed: false,
            createdAt: now,
            updatedAt: now
        };

        this.todos.push(todo);
        return { ...todo };
    }

    /**
     * 指定されたIDのTodoを削除
     * @param {string} id - 削除するTodoのID
     * @returns {boolean} - 削除が成功したかどうか
     */
    deleteTodo(id) {
        const index = this.todos.findIndex(todo => todo.id === id);
        if (index === -1) {
            return false;
        }

        this.todos.splice(index, 1);
        return true;
    }

    /**
     * 指定されたIDのTodoを取得
     * @param {string} id - 取得するTodoのID
     * @returns {Object|null} - Todoオブジェクト、または見つからない場合はnull
     */
    getTodo(id) {
        const todo = this.todos.find(todo => todo.id === id);
        return todo ? { ...todo } : null;
    }

    /**
     * すべてのTodoを取得
     * @returns {Array} - すべてのTodoの配列
     */
    getAllTodos() {
        return this.todos.map(todo => ({ ...todo }));
    }

    /**
     * Todoのタイトルを更新
     * @param {string} id - 更新するTodoのID
     * @param {string} newTitle - 新しいタイトル
     * @returns {Object|null} - 更新されたTodoオブジェクト、またはnull
     */
    updateTodo(id, newTitle) {
        if (!this.validateTitle(newTitle)) {
            console.error('Invalid todo title');
            return null;
        }

        const todo = this.todos.find(todo => todo.id === id);
        if (!todo) {
            return null;
        }

        todo.title = newTitle.trim();
        todo.updatedAt = Date.now();
        return { ...todo };
    }

    /**
     * Todoの完了状態を切り替え
     * @param {string} id - 切り替えるTodoのID
     * @returns {Object|null} - 更新されたTodoオブジェクト、またはnull
     */
    toggleTodo(id) {
        const todo = this.todos.find(todo => todo.id === id);
        if (!todo) {
            return null;
        }

        todo.completed = !todo.completed;
        todo.updatedAt = Date.now();
        return { ...todo };
    }

    /**
     * 内部配列を指定されたTodoで置き換える（ストレージからの読み込み用）
     * @param {Array} todos - 設定するTodoの配列
     */
    setTodos(todos) {
        if (!Array.isArray(todos)) {
            console.error('Todos must be an array');
            return;
        }

        this.todos = todos.map(todo => ({ ...todo }));
    }

    /**
     * アクティブなTodoの数を取得
     * @returns {number} - 未完了のTodoの数
     */
    getActiveCount() {
        return this.todos.filter(todo => !todo.completed).length;
    }

    /**
     * 完了したTodoの数を取得
     * @returns {number} - 完了したTodoの数
     */
    getCompletedCount() {
        return this.todos.filter(todo => todo.completed).length;
    }
}
