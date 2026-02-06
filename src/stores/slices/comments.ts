import { nanoid } from 'nanoid'
import type { SliceCreator, CommentsState, CommentsActions } from './types'

export const initialCommentsState: CommentsState = {
  comments: {},
  selectedCommentId: null,
  showComments: true,
  commentMode: false,
}

// Default author for local user (in a real app, this would come from auth)
const DEFAULT_AUTHOR = {
  id: 'local-user',
  name: 'Вы',
}

export const createCommentsSlice: SliceCreator<CommentsState & CommentsActions> = (set, get) => ({
  ...initialCommentsState,

  toggleCommentMode: () => {
    set((state) => {
      state.commentMode = !state.commentMode
      // When entering comment mode, exit other modes
      if (state.commentMode) {
        state.prototypeMode = false
        state.currentTool = 'select'
      }
    })
  },

  setCommentMode: (enabled) => {
    set((state) => {
      state.commentMode = enabled
      if (enabled) {
        state.prototypeMode = false
        state.currentTool = 'select'
      }
    })
  },

  toggleShowComments: () => {
    set((state) => {
      state.showComments = !state.showComments
    })
  },

  addComment: (x, y, content, elementId) => {
    const commentId = nanoid()
    const now = new Date().toISOString()

    set((state) => {
      state.comments[commentId] = {
        id: commentId,
        authorId: DEFAULT_AUTHOR.id,
        authorName: DEFAULT_AUTHOR.name,
        content,
        x,
        y,
        elementId,
        resolved: false,
        createdAt: now,
        replies: [],
      }
      state.selectedCommentId = commentId
    })

    return commentId
  },

  updateComment: (commentId, content) => {
    set((state) => {
      const comment = state.comments[commentId]
      if (comment) {
        comment.content = content
        comment.updatedAt = new Date().toISOString()
      }
    })
  },

  deleteComment: (commentId) => {
    set((state) => {
      delete state.comments[commentId]
      if (state.selectedCommentId === commentId) {
        state.selectedCommentId = null
      }
    })
  },

  selectComment: (commentId) => {
    set((state) => {
      state.selectedCommentId = commentId
    })
  },

  resolveComment: (commentId) => {
    set((state) => {
      const comment = state.comments[commentId]
      if (comment) {
        comment.resolved = true
        comment.updatedAt = new Date().toISOString()
      }
    })
  },

  reopenComment: (commentId) => {
    set((state) => {
      const comment = state.comments[commentId]
      if (comment) {
        comment.resolved = false
        comment.updatedAt = new Date().toISOString()
      }
    })
  },

  addReply: (commentId, content) => {
    const replyId = nanoid()
    const now = new Date().toISOString()

    set((state) => {
      const comment = state.comments[commentId]
      if (comment) {
        comment.replies.push({
          id: replyId,
          authorId: DEFAULT_AUTHOR.id,
          authorName: DEFAULT_AUTHOR.name,
          content,
          createdAt: now,
        })
        comment.updatedAt = now
      }
    })

    return replyId
  },

  updateReply: (commentId, replyId, content) => {
    set((state) => {
      const comment = state.comments[commentId]
      if (comment) {
        const reply = comment.replies.find((r) => r.id === replyId)
        if (reply) {
          reply.content = content
          reply.updatedAt = new Date().toISOString()
        }
      }
    })
  },

  deleteReply: (commentId, replyId) => {
    set((state) => {
      const comment = state.comments[commentId]
      if (comment) {
        comment.replies = comment.replies.filter((r) => r.id !== replyId)
        comment.updatedAt = new Date().toISOString()
      }
    })
  },

  getCommentsForElement: (elementId) => {
    const { comments } = get()
    return Object.values(comments).filter((c) => c.elementId === elementId)
  },

  getAllComments: () => {
    const { comments } = get()
    return Object.values(comments).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
  },
})
