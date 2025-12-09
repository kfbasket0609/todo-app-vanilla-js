/**
 * アプリケーション統括
 * すべてのモジュールを調整し、イベントを処理
 */

class App {
    constructor() {
        // 各モジュールのインスタンス化
        this.todoList = new TodoList();
        this.storage = new Storage();
        this.ui = new UI();

        // 初期化
        this.init();
    }

    /**
     * アプリケーションを初期化
     */
    init() {
        // ストレージからデータを読み込み
        this.loadData();

        // 初期レンダリング
        this.render();

        // イベントリスナーをバインド
        this.bindEvents();

        console.log('Todo App initialized successfully!');
    }

    /**
     * ストレージからデータを読み込む
     */
    loadData() {
        const savedTodos = this.storage.load();
        if (savedTodos.length > 0) {
            this.todoList.setTodos(savedTodos);
            console.log(`Loaded ${savedTodos.length} todos from storage`);
        }
    }

    /**
     * データを保存してUIを再レンダリング
     */
    saveAndRender() {
        const todos = this.todoList.getAllTodos();
        this.storage.save(todos);
        this.render();
    }

    /**
     * UIをレンダリング
     */
    render() {
        const todos = this.todoList.getAllTodos();
        this.ui.renderTodos(todos);
    }

    /**
     * イベントリスナーをバインド
     */
    bindEvents() {
        // フォーム送信（新規Todo追加）
        this.ui.todoForm.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleAddTodo();
        });

        // Todoリストのイベント（イベントデリゲーション）
        this.ui.todoList.addEventListener('click', (e) => {
            this.handleTodoListClick(e);
        });

        // Todoリストのチェックボックス変更
        this.ui.todoList.addEventListener('change', (e) => {
            if (e.target.classList.contains('todo-checkbox')) {
                this.handleToggleTodo(e);
            }
        });

        // 編集入力のキーボードイベント
        this.ui.todoList.addEventListener('keydown', (e) => {
            if (e.target.classList.contains('todo-edit-input')) {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    this.handleSaveEdit(e.target.dataset.id, e.target.value);
                } else if (e.key === 'Escape') {
                    const id = e.target.dataset.id;
                    const todo = this.todoList.getTodo(id);
                    this.ui.cancelEdit(id, todo);
                }
            }
        });

        // フィルターボタン
        this.ui.filterButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const filter = e.target.dataset.filter;
                this.ui.setFilter(filter);
                this.render();
            });
        });

        // Enterキーでの追加（入力フィールド）
        this.ui.todoInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                this.handleAddTodo();
            }
        });
    }

    /**
     * 新しいTodoを追加
     */
    handleAddTodo() {
        const title = this.ui.getFormInput();

        if (!title) {
            this.ui.showNotification('タスクを入力してください', 'error');
            return;
        }

        const todo = this.todoList.addTodo(title);

        if (todo) {
            this.ui.clearForm();
            this.saveAndRender();
            this.ui.showNotification('タスクを追加しました', 'success');
        } else {
            this.ui.showNotification('タスクの追加に失敗しました', 'error');
        }
    }

    /**
     * Todoリストのクリックイベントを処理
     * @param {Event} e - クリックイベント
     */
    handleTodoListClick(e) {
        const target = e.target;
        const action = target.dataset.action;
        const todoItem = target.closest('.todo-item');

        if (!todoItem) return;

        const id = todoItem.dataset.id;

        switch (action) {
            case 'delete':
                this.handleDeleteTodo(id);
                break;
            case 'edit-start':
                this.handleStartEdit(id);
                break;
            case 'save':
                const input = todoItem.querySelector('.todo-edit-input');
                if (input) {
                    this.handleSaveEdit(id, input.value);
                }
                break;
            case 'cancel':
                const todo = this.todoList.getTodo(id);
                this.ui.cancelEdit(id, todo);
                break;
        }
    }

    /**
     * Todoを削除
     * @param {string} id - 削除するTodoのID
     */
    handleDeleteTodo(id) {
        // 確認ダイアログ
        const todo = this.todoList.getTodo(id);
        if (!todo) return;

        const confirmed = confirm(`「${todo.title}」を削除しますか？`);
        if (!confirmed) return;

        // アニメーション付きで削除
        this.ui.removeTodoItem(id, () => {
            this.todoList.deleteTodo(id);
            this.saveAndRender();
            this.ui.showNotification('タスクを削除しました', 'success');
        });
    }

    /**
     * Todoの完了状態を切り替え
     * @param {Event} e - チェンジイベント
     */
    handleToggleTodo(e) {
        const todoItem = e.target.closest('.todo-item');
        if (!todoItem) return;

        const id = todoItem.dataset.id;
        const updatedTodo = this.todoList.toggleTodo(id);

        if (updatedTodo) {
            this.saveAndRender();
            const status = updatedTodo.completed ? '完了' : '未完了';
            this.ui.showNotification(`タスクを${status}にしました`, 'info');
        }
    }

    /**
     * 編集モードを開始
     * @param {string} id - 編集するTodoのID
     */
    handleStartEdit(id) {
        const todo = this.todoList.getTodo(id);
        if (!todo) return;

        this.ui.startEdit(id, todo.title);
    }

    /**
     * 編集を保存
     * @param {string} id - 保存するTodoのID
     * @param {string} newTitle - 新しいタイトル
     */
    handleSaveEdit(id, newTitle) {
        const trimmedTitle = newTitle.trim();

        if (!trimmedTitle) {
            this.ui.showNotification('タスクを入力してください', 'error');
            return;
        }

        const updatedTodo = this.todoList.updateTodo(id, trimmedTitle);

        if (updatedTodo) {
            this.saveAndRender();
            this.ui.showNotification('タスクを更新しました', 'success');
        } else {
            this.ui.showNotification('タスクの更新に失敗しました', 'error');
        }
    }
}

// DOMが読み込まれたらアプリケーションを起動
document.addEventListener('DOMContentLoaded', () => {
    window.app = new App();
});
