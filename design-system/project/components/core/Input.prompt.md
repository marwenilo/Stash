Text input with optional label, hint, and error state. Used for stash names, descriptions, URL entry, and todo text throughout the dashboard and modals.

```jsx
<Input label="Stash name" placeholder="e.g. Frontend Redesign" />
<Input label="URL" type="url" placeholder="Paste a URL and press Enter" />
<Input label="Name" error="Name is required" value="" />
<Input label="Description" hint="Optional — short context" size="sm" />
```

**States:** default (gray-50 bg) · focused (white bg, gray-400 border) · error (red border + message below)
**Sizes:** `sm` (11px, tighter padding) · `md` (13px, default)
**Note:** always use `type="url"` for URL inputs to get mobile keyboard and basic validation
