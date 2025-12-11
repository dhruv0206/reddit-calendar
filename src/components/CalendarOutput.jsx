import React, { useState, useMemo } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  MessageSquare,
  FileText,
  AlertTriangle,
  Check,
  Download,
  Copy,
} from 'lucide-react';
import useStore from '../store/useStore';
import { evaluateQuality } from '../services/calendarService';

export default function CalendarOutput({ onGenerateNextWeek }) {
  const { calendars, currentWeekIndex, setCurrentWeekIndex, company, personas, isGenerating } =
    useStore();
  const [activeTab, setActiveTab] = useState('posts');
  const [copied, setCopied] = useState(false);

  const currentCalendar = calendars[currentWeekIndex];

  const quality = useMemo(() => {
    if (!currentCalendar || !company || !personas) return null;
    return evaluateQuality(currentCalendar, company, personas);
  }, [currentCalendar, company, personas]);

  const handlePrevWeek = () => {
    if (currentWeekIndex > 0) {
      setCurrentWeekIndex(currentWeekIndex - 1);
    }
  };

  const handleNextWeek = () => {
    if (currentWeekIndex < calendars.length - 1) {
      setCurrentWeekIndex(currentWeekIndex + 1);
    } else {
      onGenerateNextWeek();
    }
  };

  const exportToCSV = () => {
    if (!currentCalendar) return;

    const postsCSV = [
      ['post_id', 'subreddit', 'title', 'body', 'author', 'timestamp', 'keywords'],
      ...currentCalendar.posts.map((p) => [
        p.post_id,
        p.subreddit,
        `"${p.title.replace(/"/g, '""')}"`,
        `"${p.body.replace(/"/g, '""')}"`,
        p.author_username,
        p.timestamp,
        p.keyword_ids,
      ]),
    ]
      .map((row) => row.join(','))
      .join('\n');

    const commentsCSV = [
      ['comment_id', 'post_id', 'parent_comment_id', 'comment_text', 'username', 'timestamp'],
      ...currentCalendar.comments.map((c) => [
        c.comment_id,
        c.post_id,
        c.parent_comment_id || '',
        `"${c.comment_text.replace(/"/g, '""')}"`,
        c.username,
        c.timestamp,
      ]),
    ]
      .map((row) => row.join(','))
      .join('\n');

    const fullCSV = `POSTS\n${postsCSV}\n\nCOMMENTS\n${commentsCSV}`;
    const blob = new Blob([fullCSV], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `content-calendar-week-${currentCalendar.weekNumber}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const copyToClipboard = () => {
    if (!currentCalendar) return;

    const text = currentCalendar.posts
      .map((post) => {
        const postComments = currentCalendar.comments.filter((c) => c.post_id === post.post_id);
        return `
=== ${post.subreddit} ===
[${post.author_username}] ${post.title}
${post.body}

Comments:
${postComments.map((c) => `  ${c.parent_comment_id ? '↳ ' : ''}[${c.username}] ${c.comment_text}`).join('\n')}
`;
      })
      .join('\n---\n');

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (calendars.length === 0) {
    return (
      <div className="card p-12 text-center">
        <div className="text-6xl mb-4 opacity-50">📅</div>
        <h3 className="text-xl font-semibold text-gray-300 mb-2">No Calendar Yet</h3>
        <p className="text-gray-500 max-w-md mx-auto">
          Configure your company info, personas, and keywords, then click "Generate" to create your
          first content calendar.
        </p>
      </div>
    );
  }

  if (!currentCalendar) return null;

  const stats = [
    {
      label: 'Posts',
      value: currentCalendar.posts.length,
      color: 'text-reddit-orange',
    },
    {
      label: 'Comments',
      value: currentCalendar.comments.length,
      color: 'text-blue-400',
    },
    {
      label: 'Subreddits',
      value: new Set(currentCalendar.posts.map((p) => p.subreddit)).size,
      color: 'text-purple-400',
    },
    {
      label: 'Personas Active',
      value: new Set([
        ...currentCalendar.posts.map((p) => p.author_username),
        ...currentCalendar.comments.map((c) => c.username),
      ]).size,
      color: 'text-green-400',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header with Navigation */}
      <div className="card p-4">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-4">
            <button
              onClick={handlePrevWeek}
              disabled={currentWeekIndex === 0}
              className="btn-secondary p-2 disabled:opacity-30"
            >
              <ChevronLeft size={20} />
            </button>

            <div className="text-center">
              <div className="text-sm text-gray-400">Week</div>
              <div className="text-2xl font-bold">{currentCalendar.weekNumber}</div>
            </div>

            <button
              onClick={handleNextWeek}
              disabled={isGenerating}
              className="btn-secondary p-2 flex items-center gap-1"
            >
              {currentWeekIndex === calendars.length - 1 ? (
                <>
                  <span className="text-sm">Generate Next</span>
                  {isGenerating ? (
                    <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <ChevronRight size={20} />
                  )}
                </>
              ) : (
                <ChevronRight size={20} />
              )}
            </button>
          </div>

          {/* Quality Score */}
          {quality && (
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-400">Quality:</span>
              <div className="w-24 h-2 bg-reddit-dark rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    quality.rating === 'high'
                      ? 'bg-green-500'
                      : quality.rating === 'medium'
                      ? 'bg-yellow-500'
                      : 'bg-red-500'
                  }`}
                  style={{ width: `${quality.score}%` }}
                />
              </div>
              <span
                className={`font-bold ${
                  quality.rating === 'high'
                    ? 'text-green-400'
                    : quality.rating === 'medium'
                    ? 'text-yellow-400'
                    : 'text-red-400'
                }`}
              >
                {quality.score}/100
              </span>
            </div>
          )}

          {/* Export Actions */}
          <div className="flex items-center gap-2">
            <button onClick={copyToClipboard} className="btn-secondary flex items-center gap-2">
              {copied ? <Check size={16} className="text-green-400" /> : <Copy size={16} />}
              {copied ? 'Copied!' : 'Copy'}
            </button>
            <button onClick={exportToCSV} className="btn-secondary flex items-center gap-2">
              <Download size={16} />
              Export CSV
            </button>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <div key={stat.label} className="card p-4">
            <div className={`text-3xl font-bold ${stat.color}`}>{stat.value}</div>
            <div className="text-sm text-gray-400">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Quality Issues */}
      {quality && quality.issues.length > 0 && (
        <div className="card p-4 border-yellow-500/30 bg-yellow-500/5">
          <div className="flex items-center gap-2 text-yellow-400 font-medium mb-2">
            <AlertTriangle size={16} />
            Quality Issues Detected
          </div>
          <div className="flex flex-wrap gap-2">
            {quality.issues.map((issue, i) => (
              <span
                key={i}
                className="text-sm text-yellow-200 bg-yellow-500/10 px-2 py-1 rounded"
              >
                {issue}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-2">
        <button
          onClick={() => setActiveTab('posts')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
            activeTab === 'posts'
              ? 'bg-reddit-orange text-white'
              : 'bg-reddit-card text-gray-400 hover:text-white'
          }`}
        >
          <FileText size={16} />
          Posts ({currentCalendar.posts.length})
        </button>
        <button
          onClick={() => setActiveTab('comments')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
            activeTab === 'comments'
              ? 'bg-reddit-orange text-white'
              : 'bg-reddit-card text-gray-400 hover:text-white'
          }`}
        >
          <MessageSquare size={16} />
          Comments ({currentCalendar.comments.length})
        </button>
      </div>

      {/* Posts Table */}
      {activeTab === 'posts' && (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-reddit-dark text-left text-sm text-gray-400">
                  <th className="p-4 font-medium">ID</th>
                  <th className="p-4 font-medium">Subreddit</th>
                  <th className="p-4 font-medium">Title</th>
                  <th className="p-4 font-medium">Body</th>
                  <th className="p-4 font-medium">Author</th>
                  <th className="p-4 font-medium">Time</th>
                  <th className="p-4 font-medium">Keywords</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-reddit-border">
                {currentCalendar.posts.map((post) => (
                  <tr key={post.post_id} className="hover:bg-reddit-cardHover transition-colors">
                    <td className="p-4 font-mono text-purple-400">{post.post_id}</td>
                    <td className="p-4 text-reddit-orange font-medium">{post.subreddit}</td>
                    <td className="p-4 max-w-[200px]">
                      <div className="font-medium truncate" title={post.title}>
                        {post.title}
                      </div>
                    </td>
                    <td className="p-4 max-w-[250px]">
                      <div className="text-sm text-gray-400 line-clamp-2" title={post.body}>
                        {post.body}
                      </div>
                    </td>
                    <td className="p-4 font-mono text-blue-400 text-sm">
                      u/{post.author_username}
                    </td>
                    <td className="p-4 text-gray-500 text-sm whitespace-nowrap">
                      {post.timestamp}
                    </td>
                    <td className="p-4">
                      <div className="flex flex-wrap gap-1">
                        {post.keyword_ids.split(', ').map((kw) => (
                          <span
                            key={kw}
                            className="bg-purple-500/20 text-purple-300 px-2 py-0.5 rounded text-xs font-mono"
                          >
                            {kw}
                          </span>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Comments Table */}
      {activeTab === 'comments' && (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-reddit-dark text-left text-sm text-gray-400">
                  <th className="p-4 font-medium">ID</th>
                  <th className="p-4 font-medium">Post</th>
                  <th className="p-4 font-medium">Reply To</th>
                  <th className="p-4 font-medium">Comment</th>
                  <th className="p-4 font-medium">Username</th>
                  <th className="p-4 font-medium">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-reddit-border">
                {currentCalendar.comments.map((comment) => (
                  <tr
                    key={comment.comment_id}
                    className="hover:bg-reddit-cardHover transition-colors"
                  >
                    <td className="p-4 font-mono text-purple-400">{comment.comment_id}</td>
                    <td className="p-4 font-mono text-reddit-orange">{comment.post_id}</td>
                    <td className="p-4">
                      {comment.parent_comment_id ? (
                        <span className="flex items-center gap-1 text-gray-500">
                          <span className="w-4 h-px bg-reddit-border" />
                          <span className="font-mono text-sm">{comment.parent_comment_id}</span>
                        </span>
                      ) : (
                        <span className="text-gray-600">—</span>
                      )}
                    </td>
                    <td className="p-4 max-w-[350px]">
                      <div className="text-sm text-gray-300" title={comment.comment_text}>
                        {comment.comment_text}
                      </div>
                    </td>
                    <td className="p-4 font-mono text-blue-400 text-sm">u/{comment.username}</td>
                    <td className="p-4 text-gray-500 text-sm whitespace-nowrap">
                      {comment.timestamp}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
