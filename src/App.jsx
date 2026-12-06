import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';

// Схема валидации через yup
const schema = yup.object({
  title: yup.string().trim().required('Введите заголовок поста'),
  body: yup.string().trim().required('Введите текст поста')
}).required();

function App() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(schema)
  });

  // 1. Получение списка постов (GET-запрос)
  useEffect(() => {
    const fetchPosts = async () => {
      try {
        setLoading(true);
        const response = await axios.get('https://dummyjson.com/posts');
        setPosts(response.data.posts);
      } catch (error) {
        console.error('Ошибка при загрузке постов:', error);
        alert('Не удалось загрузить посты');
      } finally {
        setLoading(false);
      }
    };

    fetchPosts();
  }, []);

  // 2. Отправка нового поста (POST-запрос)
  const onSubmit = async (data) => {
    try {
      setSubmitting(true);
      const response = await axios.post('https://dummyjson.com/posts/add', {
        title: data.title,
        body: data.body,
        userId: 1
      });

      // Добавляем новый пост в начало списка локально
      const newPost = {
        ...response.data,
        id: Date.now()
      };
      setPosts([newPost, ...posts]);

      alert('Пост успешно добавлен!');
      reset(); // Очистка всех inputs после отправки
    } catch (error) {
      console.error('Ошибка при добавлении поста:', error);
      alert('Ошибка при отправке поста');
    } finally {
      setSubmitting(false);
    }
  };

  // 3. Локальное удаление поста через filter()
  const handleDelete = (id) => {
    const updatedPosts = posts.filter((post) => post.id !== id);
    setPosts(updatedPosts);
  };

  return (
    <div style={styles.container}>
      <h1>Посты (DummyJSON)</h1>

      {/* Форма создания поста */}
      <form onSubmit={handleSubmit(onSubmit)} style={styles.form}>
        <h2>Добавить новый пост</h2>

        <div style={styles.field}>
          <input
            type="text"
            placeholder="Заголовок (title)"
            {...register('title')}
            style={styles.input}
          />
          {errors.title && <span style={styles.error}>{errors.title.message}</span>}
        </div>

        <div style={styles.field}>
          <textarea
            placeholder="Текст поста (body)"
            rows="3"
            {...register('body')}
            style={styles.textarea}
          />
          {errors.body && <span style={styles.error}>{errors.body.message}</span>}
        </div>

        <button type="submit" disabled={submitting} style={styles.submitBtn}>
          {submitting ? 'Отправка...' : 'Добавить пост'}
        </button>
      </form>

      {/* Индикатор загрузки или список постов */}
      {loading ? (
        <p style={styles.loading}>loading…</p>
      ) : (
        <div style={styles.list}>
          {posts.map((post) => (
            <div key={post.id} style={styles.card}>
              <h3 style={styles.cardTitle}>{post.title}</h3>
              <p style={styles.cardBody}>{post.body}</p>
              <button onClick={() => handleDelete(post.id)} style={styles.deleteBtn}>
                Удалить
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const styles = {
  container: {
    maxWidth: '700px',
    margin: '0 auto',
    padding: '20px',
    fontFamily: 'sans-serif'
  },
  form: {
    backgroundColor: '#f8fafc',
    padding: '20px',
    borderRadius: '10px',
    border: '1px solid #e2e8f0',
    marginBottom: '30px'
  },
  field: {
    marginBottom: '15px'
  },
  input: {
    width: '100%',
    padding: '10px',
    borderRadius: '6px',
    border: '1px solid #cbd5e1',
    boxSizing: 'border-box',
    fontSize: '15px'
  },
  textarea: {
    width: '100%',
    padding: '10px',
    borderRadius: '6px',
    border: '1px solid #cbd5e1',
    boxSizing: 'border-box',
    fontSize: '15px'
  },
  error: {
    color: '#dc2626',
    fontSize: '13px',
    marginTop: '4px',
    display: 'block'
  },
  submitBtn: {
    backgroundColor: '#2563eb',
    color: '#fff',
    border: 'none',
    padding: '10px 20px',
    borderRadius: '6px',
    fontSize: '15px',
    cursor: 'pointer'
  },
  loading: {
    textAlign: 'center',
    fontSize: '18px',
    color: '#64748b'
  },
  list: {
    display: 'flex',
    flexDirection: 'column',
    gap: '15px'
  },
  card: {
    border: '1px solid #e2e8f0',
    borderRadius: '8px',
    padding: '15px',
    backgroundColor: '#fff',
    boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
  },
  cardTitle: {
    marginTop: 0,
    marginBottom: '8px',
    color: '#0f172a'
  },
  cardBody: {
    color: '#334155',
    lineHeight: '1.5',
    marginBottom: '12px'
  },
  deleteBtn: {
    backgroundColor: '#ef4444',
    color: '#fff',
    border: 'none',
    padding: '6px 12px',
    borderRadius: '5px',
    cursor: 'pointer',
    fontSize: '13px'
  }
};

export default App;
