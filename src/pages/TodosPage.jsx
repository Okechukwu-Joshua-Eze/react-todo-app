import { Helmet } from 'react-helmet-async';
import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createTodo, deleteTodo, getTodos, updateTodo } from '../services/api';

function TodosPage() {
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();

  const pageFromUrl = Number(searchParams.get('page') || '1');
  const page = Number.isNaN(pageFromUrl) || pageFromUrl < 1 ? 1 : pageFromUrl;

  const search = searchParams.get('search') || '';
  const status = searchParams.get('status') || 'all';

  const { data, isError, error, isFetching } = useQuery({
    queryKey: ['todos', page, search, status],
    queryFn: () => getTodos(page, 10, search, status),
    keepPreviousData: true,
    suspense: true,
  });

  if (isError) return <p>Error: {error.message}</p>;

  const todos = data?.data ?? [];
  const meta = data?.meta;

  const updateParams = (updates) => {
    setSearchParams((prev) => {
      const sp = new URLSearchParams(prev);

      Object.entries(updates).forEach(([key, value]) => {
        if (value === '' || value === null || value === undefined) sp.delete(key);
        else sp.set(key, String(value));
      });

      return sp;
    });
  };

  const onSearchChange = (e) => updateParams({ search: e.target.value, page: 1 });
  const onStatusChange = (e) => updateParams({ status: e.target.value, page: 1 });
  const goToPage = (nextPage) => updateParams({ page: nextPage });

  // ---------- Modal State ----------
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [mode, setMode] = useState('create'); // "create" | "edit"
  const [activeTodo, setActiveTodo] = useState(null);
  const [name, setName] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    if (isModalOpen) setTimeout(() => inputRef.current?.focus(), 0);
  }, [isModalOpen]);

  const openCreate = () => {
    setMode('create');
    setActiveTodo(null);
    setName('');
    setIsModalOpen(true);
  };

  const openEdit = (todo) => {
    setMode('edit');
    setActiveTodo(todo);
    setName(todo.name || '');
    setIsModalOpen(true);
  };

  const closeModal = () => setIsModalOpen(false);

  // ---------- Mutations ----------
  const createMutation = useMutation({
    mutationFn: createTodo,

    onMutate: async (newTodo) => {
      await queryClient.cancelQueries({ queryKey: ['todos'] });

      const tempId = `temp-${Date.now()}`;
      const optimisticItem = {
        id: tempId,
        name: newTodo.name,
        status: 'TODO',
      };

      queryClient.setQueriesData({ queryKey: ['todos'] }, (old) => {
        if (!old?.data) return old;
        return { ...old, data: [optimisticItem, ...old.data] };
      });

      return { tempId };
    },

    onError: (err, _newTodo, ctx) => {
      console.error('Create failed:', err);
      alert(
        err?.response?.data?.message ||
          err?.message ||
          'Create failed. Check console for details.'
      );

      if (ctx?.tempId) {
        queryClient.setQueriesData({ queryKey: ['todos'] }, (old) => {
          if (!old?.data) return old;
          return { ...old, data: old.data.filter((t) => t.id !== ctx.tempId) };
        });
      }
    },

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['todos'] });
      closeModal();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, updates }) => updateTodo(id, updates),

    onMutate: async ({ id, updates }) => {
      await queryClient.cancelQueries({ queryKey: ['todos'] });

      const previous = queryClient.getQueriesData({ queryKey: ['todos'] });

      queryClient.setQueriesData({ queryKey: ['todos'] }, (old) => {
        if (!old?.data) return old;

        // If toggling completion, update status optimistically to match API ("TODO"/"DONE")
        const patch =
          typeof updates.completed === 'boolean'
            ? { ...updates, status: updates.completed ? 'DONE' : 'TODO' }
            : updates;

        return {
          ...old,
          data: old.data.map((t) => (t.id === id ? { ...t, ...patch } : t)),
        };
      });

      return { previous };
    },

    onError: (err, _vars, ctx) => {
      console.error('Update failed:', err);
      alert(
        err?.response?.data?.message ||
          err?.message ||
          'Update failed. Check console for details.'
      );

      if (ctx?.previous) {
        ctx.previous.forEach(([key, data]) => queryClient.setQueryData(key, data));
      }
    },

    onSuccess: (_data, vars) => {
      queryClient.invalidateQueries({ queryKey: ['todos'] });
      queryClient.invalidateQueries({ queryKey: ['todo', vars.id] });
      closeModal();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteTodo,

    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ['todos'] });

      const previous = queryClient.getQueriesData({ queryKey: ['todos'] });

      queryClient.setQueriesData({ queryKey: ['todos'] }, (old) => {
        if (!old?.data) return old;
        return { ...old, data: old.data.filter((t) => t.id !== id) };
      });

      return { previous };
    },

    onError: (err, _id, ctx) => {
      console.error('Delete failed:', err);
      alert(
        err?.response?.data?.message ||
          err?.message ||
          'Delete failed. Check console for details.'
      );

      if (ctx?.previous) {
        ctx.previous.forEach(([key, data]) => queryClient.setQueryData(key, data));
      }
    },

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['todos'] });
    },
  });

  const onSubmit = (e) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;

    if (mode === 'create') {
      createMutation.mutate({ name: trimmed });
    } else if (mode === 'edit' && activeTodo?.id) {
      updateMutation.mutate({ id: activeTodo.id, updates: { name: trimmed } });
    }
  };

  const onToggleCompleted = (todo) => {
    const isCompleted = todo.completed ?? todo.status === 'DONE';

    updateMutation.mutate({
      id: todo.id,
      updates: { completed: !isCompleted },
    });
  };

  const onDelete = (todo) => {
    const ok = window.confirm(`Delete "${todo.name}"?`);
    if (!ok) return;
    deleteMutation.mutate(todo.id);
  };

  const isSaving = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="todos-container">
      <Helmet>
        <title>Todos | React Todo App</title>
        <meta
          name="description"
          content="Browse tasks with pagination, search, filters, and full CRUD operations."
        />
      </Helmet>

      <div className="todos-header">
        <h1 className="todos-title">Todos</h1>
        <button type="button" className="primary-btn" onClick={openCreate}>
          Add Todo
        </button>
      </div>

      <div className="controls">
        <label className="control">
          <span className="control-label">Search</span>
          <input
            value={search}
            onChange={onSearchChange}
            className="control-input"
            placeholder="Search by title..."
            aria-label="Search todos by title"
          />
        </label>

        <label className="control">
          <span className="control-label">Status</span>
          <select
            value={status}
            onChange={onStatusChange}
            className="control-select"
            aria-label="Filter todos by completion"
          >
            <option value="all">All</option>
            <option value="completed">Completed</option>
            <option value="incomplete">Incomplete</option>
          </select>
        </label>
      </div>

      {isFetching ? <p style={{ textAlign: 'center' }}>Updating...</p> : null}

      <div className="todos-list">
        {todos.map((todo) => {
          const isCompleted = todo.completed ?? todo.status === 'DONE';

          return (
            <div key={todo.id} className="todo-card">
              <div className="todo-row">
                <div>
                  <Link to={`/todos/${todo.id}`} className="todo-link">
                    <h3 className="todo-name">{todo.name}</h3>
                  </Link>

                  <p className={isCompleted ? 'status completed' : 'status incomplete'}>
                    Status: {isCompleted ? 'Completed' : 'Incomplete'}
                  </p>
                </div>

                <div className="todo-actions" aria-label={`Actions for ${todo.name}`}>
                  <button
                    type="button"
                    className="small-btn"
                    onClick={() => onToggleCompleted(todo)}
                  >
                    Toggle
                  </button>

                  <button
                    type="button"
                    className="small-btn"
                    onClick={() => openEdit(todo)}
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    className="small-btn danger"
                    onClick={() => onDelete(todo)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="pagination">
        <button
          type="button"
          className="pagination-btn"
          onClick={() => goToPage(page - 1)}
          disabled={page <= 1}
        >
          Previous
        </button>

        <span className="pagination-info">
          Page <strong>{meta?.page ?? page}</strong> of{' '}
          <strong>{meta?.totalPages ?? '?'}</strong>
        </span>

        <button
          type="button"
          className="pagination-btn"
          onClick={() => goToPage(page + 1)}
          disabled={meta ? !meta.hasNextPage : false}
        >
          Next
        </button>
      </div>

      {/* Modal */}
      {isModalOpen ? (
        <div
          className="modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Todo form"
        >
          <div className="modal">
            <div className="modal-header">
              <h2 className="modal-title">{mode === 'create' ? 'Add Todo' : 'Edit Todo'}</h2>
              <button type="button" className="icon-btn" onClick={closeModal}>
                ✕
              </button>
            </div>

            <form onSubmit={onSubmit}>
              <label className="control">
                <span className="control-label">Title</span>
                <input
                  ref={inputRef}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="control-input"
                  placeholder="e.g. Buy groceries"
                  aria-label="Todo title"
                />
              </label>

              <div className="modal-actions">
                <button
                  type="button"
                  className="pagination-btn"
                  onClick={closeModal}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="primary-btn"
                  disabled={isSaving}
                >
                  {isSaving ? 'Saving...' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default TodosPage;
