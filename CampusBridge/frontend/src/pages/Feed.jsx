import { useState, useEffect } from 'react';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { HiOutlineHeart, HiHeart, HiOutlineChatBubbleLeft, HiOutlinePaperClip, HiOutlinePhoto } from 'react-icons/hi2';

const POST_TYPES = ['All', 'Doubt', 'Project', 'Internship', 'Event', 'Announcement'];
const POST_TYPE_COLORS = {
    Doubt: 'badge-warning', Project: 'badge-primary', Internship: 'badge-success',
    Event: 'badge-danger', Announcement: 'badge-primary'
};

const Feed = () => {
    const { user } = useAuth();
    const [posts, setPosts] = useState([]);
    const [content, setContent] = useState('');
    const [postType, setPostType] = useState('Doubt');
    const [filterType, setFilterType] = useState('All');
    const [mediaFiles, setMediaFiles] = useState(null);
    const [pdfFile, setPdfFile] = useState(null);
    const [commentText, setCommentText] = useState({});
    const [showComments, setShowComments] = useState({});
    const [showLikers, setShowLikers] = useState({});
    const [likersMap, setLikersMap] = useState({});
    const [loading, setLoading] = useState(true);

    const fetchPosts = async () => {
        try {
            const params = filterType !== 'All' ? { type: filterType } : {};
            const { data } = await API.get('/posts', { params });
            setPosts(data.posts || []);
        } catch (err) {
            toast.error('Failed to load feed');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchPosts(); }, [filterType]);

    const handleCreatePost = async (e) => {
        e.preventDefault();
        if (!content.trim()) return;
        const formData = new FormData();
        formData.append('content', content);
        formData.append('type', postType);
        if (mediaFiles) {
            for (let f of mediaFiles) formData.append('media', f);
        }
        if (pdfFile) formData.append('fileAttachment', pdfFile);
        try {
            const { data } = await API.post('/posts', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
            setPosts([data, ...posts]);
            setContent(''); setMediaFiles(null); setPdfFile(null);
            toast.success('Post created!');
        } catch (err) {
            toast.error('Failed to create post');
        }
    };

    const handleLike = async (postId) => {
        try {
            const { data } = await API.put(`/posts/${postId}/like`);
            setPosts(posts.map(p => p._id === postId ? { ...p, likes: data.likes } : p));
        } catch (err) {
            toast.error('Failed to like post');
        }
    };

    const handleShowLikers = async (postId) => {
        if (showLikers[postId]) {
            setShowLikers({ ...showLikers, [postId]: false });
            return;
        }
        try {
            const { data } = await API.get(`/posts/${postId}/likes`);
            setLikersMap({ ...likersMap, [postId]: data });
            setShowLikers({ ...showLikers, [postId]: true });
        } catch (err) {
            toast.error('Failed to load likers');
        }
    };

    const handleComment = async (postId) => {
        if (!commentText[postId]?.trim()) return;
        try {
            const { data } = await API.post(`/posts/${postId}/comment`, { content: commentText[postId] });
            setPosts(posts.map(p => p._id === postId ? data : p));
            setCommentText({ ...commentText, [postId]: '' });
        } catch (err) {
            toast.error('Failed to add comment');
        }
    };

    const timeAgo = (date) => {
        const s = Math.floor((Date.now() - new Date(date)) / 1000);
        if (s < 60) return 'just now';
        if (s < 3600) return `${Math.floor(s / 60)}m ago`;
        if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
        return `${Math.floor(s / 86400)}d ago`;
    };

    return (
        <div className="max-w-2xl mx-auto space-y-6">
            <h1 className="text-2xl font-bold text-white">College Feed</h1>

            {/* Create Post */}
            <form onSubmit={handleCreatePost} className="card space-y-4">
                <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center text-white text-sm font-bold shrink-0">
                        {user?.name?.charAt(0)}
                    </div>
                    <textarea
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        className="input-field min-h-[80px] resize-none"
                        placeholder="Share something with your college..."
                    />
                </div>
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <select value={postType} onChange={(e) => setPostType(e.target.value)} className="input-field text-sm py-2 w-auto">
                            {POST_TYPES.filter(t => t !== 'All').map(t => <option key={t} value={t}>{t}</option>)}
                        </select>
                        <label className="flex items-center gap-1 text-gray-400 hover:text-primary-light cursor-pointer text-sm">
                            <HiOutlinePhoto className="w-5 h-5" />
                            <input type="file" accept="image/*" multiple onChange={(e) => setMediaFiles(e.target.files)} className="hidden" />
                            Photo
                        </label>
                        <label className="flex items-center gap-1 text-gray-400 hover:text-primary-light cursor-pointer text-sm">
                            <HiOutlinePaperClip className="w-5 h-5" />
                            <input type="file" accept=".pdf" onChange={(e) => setPdfFile(e.target.files[0])} className="hidden" />
                            PDF
                        </label>
                    </div>
                    <button type="submit" className="btn-primary text-sm py-2 px-5">Post</button>
                </div>
            </form>

            {/* Filters */}
            <div className="flex gap-2 flex-wrap">
                {POST_TYPES.map(t => (
                    <button key={t} onClick={() => setFilterType(t)}
                        className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${filterType === t ? 'bg-primary text-white' : 'bg-dark-card text-gray-400 border border-dark-border hover:border-primary/30'}`}>
                        {t}
                    </button>
                ))}
            </div>

            {/* Posts */}
            {loading ? (
                <div className="text-center py-12 text-gray-500">Loading feed...</div>
            ) : posts.length === 0 ? (
                <div className="card text-center py-12 text-gray-500">No posts yet. Be the first to share!</div>
            ) : (
                posts.map(post => (
                    <div key={post._id} className="card space-y-4 animate-slide-up">
                        <div className="flex items-center gap-3">
                            <a href={`/profile/${post.authorId?._id}`} className="w-10 h-10 rounded-full bg-gradient-to-br from-secondary to-purple-600 flex items-center justify-center text-white text-sm font-bold hover:opacity-80 transition-opacity cursor-pointer">
                                {post.authorId?.name?.charAt(0)}
                            </a>
                            <div className="flex-1">
                                <a href={`/profile/${post.authorId?._id}`} className="text-white font-semibold text-sm hover:underline cursor-pointer">{post.authorId?.name}</a>
                                <p className="text-gray-500 text-xs">{post.authorId?.role} · {timeAgo(post.createdAt)}</p>
                            </div>
                            <span className={POST_TYPE_COLORS[post.type] || 'badge-primary'}>{post.type}</span>
                        </div>

                        <p className="text-gray-300 leading-relaxed">{post.content}</p>

                        {post.media?.length > 0 && (
                            <div className="grid grid-cols-2 gap-2 rounded-xl overflow-hidden">
                                {post.media.map((m, i) => (
                                    <img key={i} src={`/${m}`} alt="" className="w-full h-48 object-cover" />
                                ))}
                            </div>
                        )}

                        {post.fileAttachment && (
                            <a href={`/${post.fileAttachment}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-primary-light text-sm hover:underline">
                                <HiOutlinePaperClip className="w-4 h-4" /> View Attachment (PDF)
                            </a>
                        )}

                        <div className="flex items-center gap-6 pt-2 border-t border-dark-border">
                            <div className="relative">
                                <button onClick={() => handleLike(post._id)} className="flex items-center gap-1.5 text-sm text-gray-400 hover:text-pink-400 transition-colors">
                                    {post.likes?.includes(user?._id) ? <HiHeart className="w-5 h-5 text-pink-500" /> : <HiOutlineHeart className="w-5 h-5" />}
                                </button>
                                <span
                                    onClick={() => handleShowLikers(post._id)}
                                    className="cursor-pointer text-sm text-gray-400 hover:text-white hover:underline absolute left-7 top-0.5">
                                    {post.likes?.length || 0}
                                </span>

                                {showLikers[post._id] && likersMap[post._id] && (
                                    <div className="absolute top-8 left-0 w-48 bg-dark border border-dark-border rounded-lg shadow-xl z-10 py-2 max-h-48 overflow-y-auto">
                                        <h4 className="text-xs font-semibold text-gray-500 uppercase px-3 mb-1">Liked by</h4>
                                        {likersMap[post._id].length === 0 ? (
                                            <p className="text-xs text-gray-400 px-3">No likes yet</p>
                                        ) : (
                                            likersMap[post._id].map(liker => (
                                                <a key={liker._id} href={`/profile/${liker._id}`} className="block px-3 py-1.5 hover:bg-dark-hover flex items-center gap-2">
                                                    <img src={liker.profilePhoto ? `/${liker.profilePhoto}` : `https://ui-avatars.com/api/?name=${liker.name}&size=24`} className="w-6 h-6 rounded-full" alt="" />
                                                    <div className="flex-1 truncate">
                                                        <p className="text-white text-xs whitespace-nowrap overflow-hidden text-ellipsis">{liker.name}</p>
                                                    </div>
                                                </a>
                                            ))
                                        )}
                                    </div>
                                )}
                            </div>
                            <button onClick={() => setShowComments({ ...showComments, [post._id]: !showComments[post._id] })}
                                className="flex items-center gap-1.5 text-sm text-gray-400 hover:text-primary-light transition-colors">
                                <HiOutlineChatBubbleLeft className="w-5 h-5" />
                                <span>{post.comments?.length || 0}</span>
                            </button>
                        </div>

                        {showComments[post._id] && (
                            <div className="space-y-3 pt-2">
                                {post.comments?.map((c, i) => (
                                    <div key={i} className="flex gap-2">
                                        <div className="w-7 h-7 rounded-full bg-dark-hover flex items-center justify-center text-white text-xs font-bold shrink-0">
                                            {c.userId?.name?.charAt(0) || '?'}
                                        </div>
                                        <div className="bg-dark rounded-xl px-3 py-2 flex-1">
                                            <p className="text-xs font-semibold text-gray-300">{c.userId?.name}</p>
                                            <p className="text-sm text-gray-400">{c.content}</p>
                                        </div>
                                    </div>
                                ))}
                                <div className="flex gap-2">
                                    <input
                                        value={commentText[post._id] || ''}
                                        onChange={(e) => setCommentText({ ...commentText, [post._id]: e.target.value })}
                                        onKeyDown={(e) => e.key === 'Enter' && handleComment(post._id)}
                                        className="input-field text-sm py-2"
                                        placeholder="Write a comment..."
                                    />
                                    <button onClick={() => handleComment(post._id)} className="btn-primary text-sm py-2 px-4">Send</button>
                                </div>
                            </div>
                        )}
                    </div>
                ))
            )}
        </div>
    );
};

export default Feed;
