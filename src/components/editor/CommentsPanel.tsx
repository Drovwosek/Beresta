import { useState, useMemo } from 'react'
import { useEditorStore } from '@/stores'
import { MessageSquare, Check, RotateCcw, Trash2, Send, X, Eye, EyeOff, Plus } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Comment } from '@/features/elements/types'

interface CommentsPanelProps {
  isOpen: boolean
  onClose: () => void
}

export function CommentsPanel({ isOpen, onClose }: CommentsPanelProps) {
  const comments = useEditorStore((s) => s.comments)
  const selectedCommentId = useEditorStore((s) => s.selectedCommentId)
  const showComments = useEditorStore((s) => s.showComments)
  const selectComment = useEditorStore((s) => s.selectComment)
  const toggleShowComments = useEditorStore((s) => s.toggleShowComments)
  const resolveComment = useEditorStore((s) => s.resolveComment)
  const reopenComment = useEditorStore((s) => s.reopenComment)
  const deleteComment = useEditorStore((s) => s.deleteComment)
  const updateComment = useEditorStore((s) => s.updateComment)
  const addReply = useEditorStore((s) => s.addReply)
  const deleteReply = useEditorStore((s) => s.deleteReply)
  const commentMode = useEditorStore((s) => s.commentMode)
  const toggleCommentMode = useEditorStore((s) => s.toggleCommentMode)

  const [filter, setFilter] = useState<'all' | 'open' | 'resolved'>('all')
  const [replyText, setReplyText] = useState('')
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null)
  const [editText, setEditText] = useState('')

  const commentsList = useMemo(() => {
    const allComments = Object.values(comments)
    const filtered = filter === 'all'
      ? allComments
      : filter === 'open'
        ? allComments.filter((c) => !c.resolved)
        : allComments.filter((c) => c.resolved)

    return filtered.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
  }, [comments, filter])

  const selectedComment = selectedCommentId ? comments[selectedCommentId] : null

  if (!isOpen) return null

  const handleReply = () => {
    if (selectedCommentId && replyText.trim()) {
      addReply(selectedCommentId, replyText.trim())
      setReplyText('')
    }
  }

  const handleStartEdit = (comment: Comment) => {
    setEditingCommentId(comment.id)
    setEditText(comment.content)
  }

  const handleSaveEdit = () => {
    if (editingCommentId && editText.trim()) {
      updateComment(editingCommentId, editText.trim())
      setEditingCommentId(null)
      setEditText('')
    }
  }

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr)
    const now = new Date()
    const diff = now.getTime() - date.getTime()
    const minutes = Math.floor(diff / 60000)
    const hours = Math.floor(diff / 3600000)
    const days = Math.floor(diff / 86400000)

    if (minutes < 1) return 'Только что'
    if (minutes < 60) return `${minutes} мин. назад`
    if (hours < 24) return `${hours} ч. назад`
    if (days < 7) return `${days} дн. назад`
    return date.toLocaleDateString('ru-RU')
  }

  return (
    <div className="w-80 bg-white border-l border-neutral-200 flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-neutral-200">
        <div className="flex items-center gap-2">
          <MessageSquare size={18} className="text-neutral-600" />
          <h2 className="font-medium text-sm">Комментарии</h2>
          <span className="text-xs text-neutral-500 bg-neutral-100 px-2 py-0.5 rounded-full">
            {Object.keys(comments).length}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={toggleShowComments}
            className={cn(
              'p-1.5 rounded hover:bg-neutral-100',
              showComments ? 'text-blue-600' : 'text-neutral-400'
            )}
            title={showComments ? 'Скрыть комментарии' : 'Показать комментарии'}
          >
            {showComments ? <Eye size={16} /> : <EyeOff size={16} />}
          </button>
          <button
            onClick={onClose}
            className="p-1.5 rounded hover:bg-neutral-100 text-neutral-600"
          >
            <X size={16} />
          </button>
        </div>
      </div>

      {/* Add Comment Button */}
      <div className="px-4 py-2 border-b border-neutral-200">
        <button
          onClick={toggleCommentMode}
          className={cn(
            'w-full flex items-center justify-center gap-2 px-3 py-2 rounded text-sm transition-colors',
            commentMode
              ? 'bg-blue-500 text-white hover:bg-blue-600'
              : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
          )}
        >
          <Plus size={16} />
          {commentMode ? 'Кликните на холст...' : 'Добавить комментарий'}
        </button>
      </div>

      {/* Filters */}
      <div className="flex px-4 py-2 gap-1 border-b border-neutral-200">
        {(['all', 'open', 'resolved'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={cn(
              'px-3 py-1 text-xs rounded',
              filter === f
                ? 'bg-blue-100 text-blue-700'
                : 'text-neutral-600 hover:bg-neutral-100'
            )}
          >
            {f === 'all' ? 'Все' : f === 'open' ? 'Открытые' : 'Решённые'}
          </button>
        ))}
      </div>

      {/* Comments List */}
      <div className="flex-1 overflow-y-auto">
        {commentsList.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-neutral-400 text-sm">
            <MessageSquare size={32} className="mb-2" />
            <p>Нет комментариев</p>
            <p className="text-xs">Кликните на холст, чтобы добавить</p>
          </div>
        ) : (
          <div className="divide-y divide-neutral-100">
            {commentsList.map((comment, index) => (
              <div
                key={comment.id}
                onClick={() => selectComment(comment.id)}
                className={cn(
                  'p-3 cursor-pointer transition-colors',
                  selectedCommentId === comment.id
                    ? 'bg-blue-50'
                    : 'hover:bg-neutral-50'
                )}
              >
                <div className="flex items-start gap-2">
                  {/* Number badge */}
                  <div
                    className={cn(
                      'w-6 h-6 rounded-full flex items-center justify-center text-xs text-white font-medium flex-shrink-0',
                      comment.resolved ? 'bg-green-500' : 'bg-amber-500'
                    )}
                  >
                    {index + 1}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-medium text-neutral-900">
                        {comment.authorName}
                      </span>
                      <span className="text-xs text-neutral-400">
                        {formatDate(comment.createdAt)}
                      </span>
                      {comment.resolved && (
                        <span className="text-xs bg-green-100 text-green-700 px-1.5 py-0.5 rounded">
                          Решён
                        </span>
                      )}
                    </div>

                    {editingCommentId === comment.id ? (
                      <div className="space-y-2">
                        <textarea
                          value={editText}
                          onChange={(e) => setEditText(e.target.value)}
                          className="w-full px-2 py-1 text-sm border border-neutral-200 rounded resize-none focus:outline-none focus:border-blue-500"
                          rows={2}
                        />
                        <div className="flex gap-1">
                          <button
                            onClick={handleSaveEdit}
                            className="px-2 py-1 text-xs bg-blue-500 text-white rounded hover:bg-blue-600"
                          >
                            Сохранить
                          </button>
                          <button
                            onClick={() => setEditingCommentId(null)}
                            className="px-2 py-1 text-xs bg-neutral-100 text-neutral-600 rounded hover:bg-neutral-200"
                          >
                            Отмена
                          </button>
                        </div>
                      </div>
                    ) : (
                      <p className="text-sm text-neutral-700 break-words">
                        {comment.content}
                      </p>
                    )}

                    {/* Replies */}
                    {comment.replies.length > 0 && (
                      <div className="mt-2 ml-2 pl-2 border-l-2 border-neutral-200 space-y-2">
                        {comment.replies.map((reply) => (
                          <div key={reply.id} className="text-sm">
                            <div className="flex items-center gap-2">
                              <span className="font-medium text-neutral-800">
                                {reply.authorName}
                              </span>
                              <span className="text-xs text-neutral-400">
                                {formatDate(reply.createdAt)}
                              </span>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation()
                                  deleteReply(comment.id, reply.id)
                                }}
                                className="p-0.5 text-neutral-400 hover:text-red-500"
                              >
                                <X size={12} />
                              </button>
                            </div>
                            <p className="text-neutral-600">{reply.content}</p>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Actions */}
                    {selectedCommentId === comment.id && (
                      <div className="flex items-center gap-1 mt-2">
                        {comment.resolved ? (
                          <button
                            onClick={(e) => {
                              e.stopPropagation()
                              reopenComment(comment.id)
                            }}
                            className="p-1 text-amber-600 hover:bg-amber-50 rounded"
                            title="Переоткрыть"
                          >
                            <RotateCcw size={14} />
                          </button>
                        ) : (
                          <button
                            onClick={(e) => {
                              e.stopPropagation()
                              resolveComment(comment.id)
                            }}
                            className="p-1 text-green-600 hover:bg-green-50 rounded"
                            title="Решить"
                          >
                            <Check size={14} />
                          </button>
                        )}
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            handleStartEdit(comment)
                          }}
                          className="p-1 text-neutral-400 hover:bg-neutral-100 rounded"
                          title="Редактировать"
                        >
                          <MessageSquare size={14} />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            deleteComment(comment.id)
                          }}
                          className="p-1 text-red-400 hover:bg-red-50 rounded"
                          title="Удалить"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Reply Input */}
      {selectedComment && !selectedComment.resolved && (
        <div className="p-3 border-t border-neutral-200">
          <div className="flex gap-2">
            <input
              type="text"
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleReply()}
              placeholder="Написать ответ..."
              className="flex-1 px-3 py-2 text-sm border border-neutral-200 rounded focus:outline-none focus:border-blue-500"
            />
            <button
              onClick={handleReply}
              disabled={!replyText.trim()}
              className="p-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Send size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
