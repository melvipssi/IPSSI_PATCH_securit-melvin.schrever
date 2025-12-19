import { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import './App.css';

const API_BASE = process.env.REACT_APP_API_BASE || 'http://localhost:8001';

function App() {
  const [users, setUsers] = useState([]);
  const [queryId, setQueryId] = useState('');
  const [queriedUser, setQueriedUser] = useState(null);

  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');

  const [error, setError] = useState(null);
  const [notice, setNotice] = useState(null);

  const [loadingUsers, setLoadingUsers] = useState(true);
  const [loadingComments, setLoadingComments] = useState(true);
  const [apiUp, setApiUp] = useState(null);

  const totalUsers = users.length;
  const totalComments = comments.length;

  const idNum = useMemo(() => {
    const n = Number(queryId);
    return Number.isInteger(n) ? n : NaN;
  }, [queryId]);

  useEffect(() => {
    let alive = true;

    const boot = async () => {
      setError(null);

      // API status
      try {
        await axios.get(`${API_BASE}/health`, { timeout: 2500 });
        if (alive) setApiUp(true);
      } catch {
        if (alive) setApiUp(false);
      }

      // Users
      try {
        setLoadingUsers(true);
        const res = await axios.get(`${API_BASE}/api/users`);
        if (alive) setUsers(Array.isArray(res.data) ? res.data : []);
      } catch {
        if (alive) setError("Impossible de charger la liste d'utilisateurs.");
      } finally {
        if (alive) setLoadingUsers(false);
      }

      // Comments
      await loadComments(alive);
    };

    boot();
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadComments = async (alive = true) => {
    try {
      setLoadingComments(true);
      const res = await axios.get(`${API_BASE}/api/comments`);
      if (alive) setComments(Array.isArray(res.data) ? res.data : []);
    } catch {
      if (alive) setError("Impossible de charger les commentaires.");
    } finally {
      if (alive) setLoadingComments(false);
    }
  };

  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(null), 2500);
    return () => clearTimeout(t);
  }, [notice]);

  const quickPickUser = (id) => {
    setQueryId(String(id));
    setQueriedUser(null);
    setError(null);
    setNotice(null);
  };

  const handleQuery = async (e) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setQueriedUser(null);

    if (!Number.isInteger(idNum) || idNum <= 0) {
      setError('Entre un ID numérique (ex: 1, 2, 3).');
      return;
    }

    try {
      const res = await axios.get(`${API_BASE}/api/users/${idNum}`);
      setQueriedUser(res.data);
      setNotice('Utilisateur trouvé ✅');
    } catch {
      setError('User not found (or server error).');
    }
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setNotice(null);

    const content = newComment.trim();
    if (!content) {
      setError('Ton commentaire est vide.');
      return;
    }

    try {
      await axios.post(`${API_BASE}/api/comments`, { content });
      setNewComment('');
      setNotice('Commentaire posté ✅');
      await loadComments(true);
    } catch {
      setError('Could not post comment.');
    }
  };

  return (
    <div className="page">
      <div className="bgGlow" aria-hidden="true" />

      <header className="topbar">
        <div className="brand">
          <div className="logoMark" aria-hidden="true">DB</div>
          <div>
            <h1>SQLite Dashboard</h1>
            <p>Routes séparées • Validation • ORM Prisma</p>
          </div>
        </div>

        <div className="statusRow">
          <span className={`pill ${apiUp === true ? 'ok' : apiUp === false ? 'ko' : ''}`}>
            API {apiUp === null ? '…' : apiUp ? 'Online' : 'Offline'}
          </span>
          <span className="pill">Users: <b>{totalUsers}</b></span>
          <span className="pill">Comments: <b>{totalComments}</b></span>
        </div>
      </header>

      <main className="grid">
        <section className="card usersCard">
          <div className="cardHead">
            <div>
              <h2>Users</h2>
              <p>Choisis un ID ou recherche un utilisateur.</p>
            </div>
          </div>

          <div className="chipWrap" aria-label="User IDs">
            {loadingUsers ? (
              <div className="skeletonRow">
                <div className="skeleton chipSkel" />
                <div className="skeleton chipSkel" />
                <div className="skeleton chipSkel" />
              </div>
            ) : (
              users.map((u) => (
                <button
                  key={u.id}
                  className="chip"
                  type="button"
                  onClick={() => quickPickUser(u.id)}
                  title="Cliquer pour remplir l’ID"
                >
                  #{u.id}
                </button>
              ))
            )}
          </div>

          <form className="formRow" onSubmit={handleQuery}>
            <label className="field">
              <span className="label">User ID</span>
              <input
                className="input"
                value={queryId}
                onChange={(e) => setQueryId(e.target.value)}
                placeholder="Ex: 1"
                inputMode="numeric"
              />
            </label>

            <button className="btn primary" type="submit">
              Query
            </button>
          </form>

          {queriedUser && (
            <div className="result">
              <div className="avatar" aria-hidden="true">
                {String(queriedUser.name || '?').slice(0, 1).toUpperCase()}
              </div>
              <div className="resultText">
                <div className="resultTitle">
                  {queriedUser.name || 'Sans nom'}
                  <span className="mini">ID #{queriedUser.id}</span>
                </div>
                <div className="resultMeta">Retour API: utilisateur (sans password)</div>
              </div>
            </div>
          )}

          {(error || notice) && (
            <div className="messages">
              {error && <div className="msg error">{error}</div>}
              {notice && <div className="msg ok">{notice}</div>}
            </div>
          )}
        </section>

        <section className="card commentsCard">
          <div className="cardHead">
            <div>
              <h2>Commentaires</h2>
              <p>Affichage React = texte (pas d’exécution HTML).</p>
            </div>
          </div>

          <form className="commentForm" onSubmit={handleCommentSubmit}>
            <textarea
              className="textarea"
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Écris un commentaire…"
              maxLength={500}
            />
            <div className="commentBar">
              <span className="muted">{newComment.trim().length}/500</span>
              <button className="btn" type="submit">Post</button>
            </div>
          </form>

          <div className="divider" />

          <div className="list">
            {loadingComments ? (
              <div className="stack">
                <div className="skeleton lineSkel" />
                <div className="skeleton lineSkel" />
                <div className="skeleton lineSkel" />
              </div>
            ) : comments.length === 0 ? (
              <div className="empty">
                <div className="emptyIcon" aria-hidden="true">✍️</div>
                <div>
                  <div className="emptyTitle">Aucun commentaire</div>
                  <div className="muted">Poste le premier !</div>
                </div>
              </div>
            ) : (
              comments.map((c) => (
                <div className="commentItem" key={c.id}>
                  <div className="commentTop">
                    <span className="commentId">Comment #{c.id}</span>
                  </div>
                  <div className="commentBody">{c.content}</div>
                </div>
              ))
            )}
          </div>
        </section>
      </main>

      <footer className="footer">
        <span className="muted">Backend: {API_BASE}</span>
      </footer>
    </div>
  );
}

export default App;
