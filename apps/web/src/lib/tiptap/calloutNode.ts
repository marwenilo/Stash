import { Node, mergeAttributes } from '@tiptap/core'

export type CalloutVariant = 'info' | 'warn' | 'tip'

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    callout: {
      /** Wrap the selection in a callout, switch its variant, or unwrap if it's already this variant. */
      toggleCallout: (variant?: CalloutVariant) => ReturnType
    }
  }
}

/**
 * Confluence-style callout/info panel. A block container with a `variant`
 * (info | warn | tip). The leading icon + accent are pure CSS (`.note-callout`
 * in app.css keyed off `[data-variant]`), so the node model stays clean and
 * round-trips losslessly through the stored ProseMirror JSON.
 */
export const Callout = Node.create({
  name: 'callout',
  group: 'block',
  content: 'block+',
  defining: true,

  addAttributes() {
    return {
      variant: {
        default: 'info',
        parseHTML: (el) => el.getAttribute('data-variant') ?? 'info',
        renderHTML: (attrs) => ({ 'data-variant': String(attrs.variant ?? 'info') }),
      },
    }
  },

  parseHTML() {
    return [{ tag: 'div[data-callout]' }]
  },

  renderHTML({ HTMLAttributes }) {
    return ['div', mergeAttributes(HTMLAttributes, { 'data-callout': '', class: 'note-callout' }), 0]
  },

  addCommands() {
    return {
      toggleCallout:
        (variant: CalloutVariant = 'info') =>
        ({ editor, commands }) => {
          if (editor.isActive('callout')) {
            if (editor.getAttributes('callout').variant === variant) return commands.lift('callout')
            return commands.updateAttributes('callout', { variant })
          }
          return commands.wrapIn('callout', { variant })
        },
    }
  },
})
