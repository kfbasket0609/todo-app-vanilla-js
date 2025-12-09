/**
 * DOM操作とレンダリング
 */

class UI {
    constructor() {
        // DOM要素の参照
        this.todoList = document.getElementById('todo-list');
        this.todoForm = document.getElementById('todo-form');
        this.todoInput = document.getElementById('todo-input');
        this.emptyState = document.getElementById('empty-state');
        this.todoCount = document.getElementById('todo-count');
        this.filterButtons = document.querySelectorAll('.filter-btn');

        this.currentFilter = 'all'; // all, active, completed
    }

    /**
     * フォームの入力値を取得
     * @returns {string} - トリムされた入力値
     */
    getFormInput() {
        return this.todoInput.value.trim();
    }

    /**
     * フォームをクリア
     */
    clearForm() {
        this.todoInput.value = '';
        this.todoInput.focus();
    }

    /**
     * すべてのTodoをレンダリング
     * @param {Array} todos - レンダリングするTodoの配列
     */
    renderTodos(todos) {
        // リストをクリア
        this.todoList.innerHTML = '';

        // フィルタリング
        const filteredTodos = this.filterTodos(todos);

        // 空の状態をチェック
        if (filteredTodos.length === 0) {
            this.showEmptyState(true);
        } else {
            this.showEmptyState(false);

            // 各Todoをレンダリング
            filteredTodos.forEach(todo => {
                const todoElement = this.createTodoElement(todo);
                this.todoList.appendChild(todoElement);
            });
        }

        // カウントを更新
        this.updateCount(todos);
    }

    /**
     * フィルタに基づいてTodoをフィルタリング
     * @param {Array} todos - Todoの配列
     * @returns {Array} - フィルタリングされたTodo配列
     */
    filterTodos(todos) {
        switch (this.currentFilter) {
            case 'active':
                return todos.filter(todo => !todo.completed);
            case 'completed':
                return todos.filter(todo => todo.completed);
            case 'all':
            default:
                return todos;
        }
    }

    /**
     * 単一のTodo要素を作成
     * @param {Object} todo - Todoオブジェクト
     * @returns {HTMLElement} - 作成されたTodo要素
     */
    createTodoElement(todo) {
        const li = document.createElement('li');
        li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
        li.dataset.id = todo.id;

        // チェックボックス
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.className = 'todo-checkbox';
        checkbox.checked = todo.completed;
        checkbox.dataset.action = 'toggle';

        // テキスト
        const text = document.createElement('span');
        text.className = 'todo-text';
        text.textContent = todo.title;
        text.dataset.action = 'edit-start';

        // ボタングループ
        const buttonGroup = document.createElement('div');
        buttonGroup.className = 'todo-buttons';

        // 編集ボタン
        const editButton = document.createElement('button');
        editButton.className = 'edit-button';
        editButton.textContent = '編集';
        editButton.dataset.action = 'edit-start';
        editButton.setAttribute('aria-label', `${todo.title}を編集`);

        // 削除ボタン
        const deleteButton = document.createElement('button');
        deleteButton.className = 'delete-button';
        deleteButton.textContent = '削除';
        deleteButton.dataset.action = 'delete';
        deleteButton.setAttribute('aria-label', `${todo.title}を削除`);

        buttonGroup.appendChild(editButton);
        buttonGroup.appendChild(deleteButton);

        li.appendChild(checkbox);
        li.appendChild(text);
        li.appendChild(buttonGroup);

        return li;
    }

    /**
     * 編集モードに切り替え
     * @param {string} id - 編集するTodoのID
     * @param {string} currentTitle - 現在のタイトル
     */
    startEdit(id, currentTitle) {
        const todoItem = this.todoList.querySelector(`[data-id="${id}"]`);
        if (!todoItem) return;

        // 既に編集中の項目をキャンセル
        const existingEdit = this.todoList.querySelector('.todo-edit-input');
        if (existingEdit) {
            this.cancelEdit(existingEdit.closest('.todo-item').dataset.id);
        }

        // チェックボックスを保持
        const checkbox = todoItem.querySelector('.todo-checkbox');

        // 編集入力を作成
        const input = document.createElement('input');
        input.type = 'text';
        input.className = 'todo-edit-input';
        input.value = currentTitle;
        input.dataset.id = id;
        input.maxLength = 500;

        // ボタングループ
        const buttonGroup = document.createElement('div');
        buttonGroup.className = 'todo-buttons';

        // 保存ボタン
        const saveButton = document.createElement('button');
        saveButton.className = 'save-button';
        saveButton.textContent = '保存';
        saveButton.dataset.action = 'save';

        // キャンセルボタン
        const cancelButton = document.createElement('button');
        cancelButton.className = 'cancel-button';
        cancelButton.textContent = 'キャンセル';
        cancelButton.dataset.action = 'cancel';

        buttonGroup.appendChild(saveButton);
        buttonGroup.appendChild(cancelButton);

        // 内容を置き換え
        todoItem.innerHTML = '';
        todoItem.appendChild(checkbox);
        todoItem.appendChild(input);
        todoItem.appendChild(buttonGroup);

        // フォーカスしてテキストを選択
        input.focus();
        input.select();
    }

    /**
     * 編集をキャンセルして通常表示に戻す
     * @param {string} id - TodoのID
     * @param {Object} todo - 元のTodoオブジェクト
     */
    cancelEdit(id, todo = null) {
        const todoItem = this.todoList.querySelector(`[data-id="${id}"]`);
        if (!todoItem || !todo) return;

        // 通常の要素を再作成
        const newElement = this.createTodoElement(todo);
        todoItem.replaceWith(newElement);
    }

    /**
     * 特定のTodoアイテムを更新
     * @param {string} id - 更新するTodoのID
     * @param {Object} todo - 更新されたTodoオブジェクト
     */
    updateTodoItem(id, todo) {
        const todoItem = this.todoList.querySelector(`[data-id="${id}"]`);
        if (!todoItem) return;

        const newElement = this.createTodoElement(todo);
        todoItem.replaceWith(newElement);
    }

    /**
     * Todoアイテムを削除（アニメーション付き）
     * @param {string} id - 削除するTodoのID
     * @param {Function} callback - アニメーション後に実行するコールバック
     */
    removeTodoItem(id, callback) {
        const todoItem = this.todoList.querySelector(`[data-id="${id}"]`);
        if (!todoItem) return;

        // フェードアウトアニメーション
        todoItem.classList.add('fade-out');

        setTimeout(() => {
            todoItem.remove();
            if (callback) callback();
        }, 300);
    }

    /**
     * 空の状態を表示/非表示
     * @param {boolean} show - 表示する場合true
     */
    showEmptyState(show) {
        if (show) {
            this.emptyState.classList.add('show');
        } else {
            this.emptyState.classList.remove('show');
        }
    }

    /**
     * Todoカウントを更新
     * @param {Array} todos - すべてのTodo配列
     */
    updateCount(todos) {
        const activeCount = todos.filter(todo => !todo.completed).length;
        const completedCount = todos.filter(todo => todo.completed).length;
        const total = todos.length;

        if (total === 0) {
            this.todoCount.textContent = '';
        } else {
            this.todoCount.textContent = `${activeCount}件のアクティブなタスク / 合計 ${total}件`;
        }
    }

    /**
     * フィルタを設定
     * @param {string} filter - フィルタータイプ（all, active, completed）
     */
    setFilter(filter) {
        this.currentFilter = filter;

        // アクティブなボタンを更新
        this.filterButtons.forEach(btn => {
            if (btn.dataset.filter === filter) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
    }

    /**
     * 通知メッセージを表示（簡易版）
     * @param {string} message - 表示するメッセージ
     * @param {string} type - メッセージタイプ（info, success, error）
     */
    showNotification(message, type = 'info') {
        // シンプルな実装：コンソールに出力
        // より高度な実装では、トーストUIを作成できます
        console.log(`[${type.toUpperCase()}] ${message}`);
    }
}
