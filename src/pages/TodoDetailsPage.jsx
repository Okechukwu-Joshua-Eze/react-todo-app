import { Helmet } from 'react-helmet-async';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getTodoById } from '../services/api';

function TodoDetailsPage() {
  const { id } = useParams();

  const { data, isError, error } = useQuery({
    queryKey: ['todo', id],
    queryFn: () => getTodoById(id),
    suspense: true,
  });

  if (isError) {
    return <p>Error: {error.message}</p>;
  }

  const todo = data;
  const isCompleted = todo?.completed ?? todo?.status === 'DONE';

  return (
    <div className="details-container">
      <Helmet>
        <title>
          {todo?.name
            ? `${todo.name} | Todo Details | React Todo App`
            : 'Todo Details | React Todo App'}
        </title>
        <meta
          name="description"
          content="View a single todo with full details and status."
        />
      </Helmet>

      <h1 className="details-title">Todo Details</h1>

      <div className="details-card">
        <h2>{todo?.name}</h2>
        <p>
          <strong>ID:</strong> {todo?.id}
        </p>

        <p className={isCompleted ? 'status completed' : 'status incomplete'}>
          Status: {isCompleted ? 'Completed' : 'Incomplete'}
        </p>
      </div>

      <Link to="/" className="back-btn">
        ← Back to Todos
      </Link>
    </div>
  );
}

export default TodoDetailsPage;

