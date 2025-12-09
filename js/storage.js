/**
 * LocalStorage永続化レイヤー
 */

class Storage {
    constructor(storageKey = 'todos') {
        this.storageKey = storageKey;
    }

    /**
     * Todosをローカルストレージに保存
     * @param {Array} todos - 保存するTodoの配列
     * @returns {boolean} - 保存が成功したかどうか
     */
    save(todos) {
        if (!Array.isArray(todos)) {
            console.error('Todos must be an array');
            return false;
        }

        try {
            const jsonData = JSON.stringify(todos);
            localStorage.setItem(this.storageKey, jsonData);
            return true;
        } catch (error) {
            if (error.name === 'QuotaExceededError') {
                console.error('Storage quota exceeded. Cannot save todos.');
                alert('ストレージの容量が不足しています。一部のタスクを削除してください。');
            } else {
                console.error('Error saving todos:', error);
            }
            return false;
        }
    }

    /**
     * ローカルストレージからTodosを読み込み
     * @returns {Array} - 読み込まれたTodoの配列、またはエラー時は空配列
     */
    load() {
        try {
            const jsonData = localStorage.getItem(this.storageKey);

            if (jsonData === null) {
                // データが存在しない（新規ユーザー）
                return [];
            }

            const todos = JSON.parse(jsonData);

            if (!Array.isArray(todos)) {
                console.warn('Stored data is not an array. Starting fresh.');
                return [];
            }

            // 基本的なデータ構造の検証
            const validTodos = todos.filter(todo => {
                return todo &&
                       typeof todo.id === 'string' &&
                       typeof todo.title === 'string' &&
                       typeof todo.completed === 'boolean';
            });

            if (validTodos.length !== todos.length) {
                console.warn('Some todos were invalid and have been filtered out.');
            }

            return validTodos;
        } catch (error) {
            console.error('Error loading todos. Starting with empty list:', error);
            // データが破損している場合、空配列で開始
            return [];
        }
    }

    /**
     * ローカルストレージからすべてのデータをクリア
     * @returns {boolean} - クリアが成功したかどうか
     */
    clear() {
        try {
            localStorage.removeItem(this.storageKey);
            return true;
        } catch (error) {
            console.error('Error clearing storage:', error);
            return false;
        }
    }

    /**
     * ストレージにデータが存在するかチェック
     * @returns {boolean} - データが存在する場合true
     */
    hasData() {
        try {
            return localStorage.getItem(this.storageKey) !== null;
        } catch (error) {
            console.error('Error checking storage:', error);
            return false;
        }
    }

    /**
     * ストレージの使用状況を取得（デバッグ用）
     * @returns {Object} - 使用量の情報
     */
    getUsageInfo() {
        try {
            const data = localStorage.getItem(this.storageKey) || '';
            const bytes = new Blob([data]).size;
            const kilobytes = (bytes / 1024).toFixed(2);

            return {
                bytes: bytes,
                kilobytes: kilobytes,
                itemCount: this.load().length
            };
        } catch (error) {
            console.error('Error getting usage info:', error);
            return null;
        }
    }
}
