Colored identity dot for a stash — appears in the sidebar list, dashboard header, and stash picker. Always matches the stash's assigned color.

```jsx
<StashDot color="blue" />
<StashDot color="teal" size="sm" />
<StashDot color="coral" size="lg" />

{/* Typical sidebar usage */}
<div style={{ display:'flex', alignItems:'center', gap:10 }}>
  <StashDot color={stash.color} size="sm" />
  <span>{stash.name}</span>
</div>
```

**Sizes:** `xs` 6px · `sm` 8px · `md` 10px (default) · `lg` 14px · `xl` 18px
**Colors:** the 7 stash accent colors only — `blue teal amber coral purple pink green`
