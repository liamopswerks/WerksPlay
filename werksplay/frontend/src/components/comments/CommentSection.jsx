import { useState, useEffect } from "react";
import { getComments, postComment } from "../../api/comments";

export default function CommentSection({ model, objectId }) {
  const [comments, setComments] = useState([]);
  const [author, setAuthor]     = useState("");
  const [message, setMessage]   = useState("");
  const [loading, setLoading]   = useState(false);

  const fetchComments = async () => {
    const res = await getComments(model, objectId);
    setComments(res.data.results ?? res.data);
  };

  useEffect(() => { fetchComments(); }, [model, objectId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!author.trim() || !message.trim()) return;
    setLoading(true);
    try {
      // We need the ContentType id from the backend; using model name approach
      await postComment({ author_name: author, message, object_id: objectId, content_type_name: model });
      setMessage("");
      fetchComments();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mt-6">
      <h3 className="font-game font-bold text-white/80 uppercase tracking-wider text-sm mb-4">
        💬 Comments ({comments.length})
      </h3>

      {/* Comment list */}
      <div className="flex flex-col gap-3 mb-5">
        {comments.length === 0 && (
          <p className="text-white/30 text-sm">No comments yet. Be the first!</p>
        )}
        {comments.map((c) => (
          <div key={c.id} className="bg-navy-700 border border-white/5 rounded-lg px-4 py-3">
            <div className="flex items-center justify-between mb-1">
              <span className="text-cyan text-xs font-semibold">{c.author_name}</span>
              <span className="text-white/20 text-xs">
                {new Date(c.created_at).toLocaleString("en-PH", { dateStyle: "medium", timeStyle: "short" })}
              </span>
            </div>
            <p className="text-white/70 text-sm">{c.message}</p>
          </div>
        ))}
      </div>

      {/* Post comment form */}
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <input
          className="input"
          placeholder="Your name"
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
          maxLength={100}
        />
        <textarea
          className="input resize-none"
          rows={3}
          placeholder="Write a comment..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
        <button type="submit" disabled={loading} className="btn-cyan self-start">
          {loading ? "Posting…" : "Post Comment"}
        </button>
      </form>
    </div>
  );
}
