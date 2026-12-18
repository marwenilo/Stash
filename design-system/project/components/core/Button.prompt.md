General-purpose button for all primary, secondary, ghost, and destructive actions in the Stash UI.

```jsx
<Button variant="primary" size="md">Create stash</Button>
<Button variant="secondary" size="sm">Cancel</Button>
<Button variant="ghost" size="sm">Open all</Button>
<Button variant="danger" size="md">Delete</Button>
<Button variant="primary" disabled>Saving…</Button>
```

**Variants:** `primary` (gray-900 fill) · `secondary` (gray-100 fill) · `ghost` (transparent, hover reveals bg) · `danger` (red fill)
**Sizes:** `sm` (11px/5px pad) · `md` (13px/7px pad, default) · `lg` (15px/10px pad)
**Disabled:** pass `disabled` prop — button becomes 40% opacity, cursor not-allowed
