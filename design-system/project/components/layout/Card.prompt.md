White surface container with border, border-radius, and optional shadow. The base building block for any content panel, settings section, or info block.

```jsx
<Card>Simple content here</Card>
<Card padding="lg" shadow="md">Elevated panel</Card>
<Card onClick={() => openStash(id)}>Clickable — subtle hover border darkens</Card>
<Card padding="none"><img src="..." style={{ borderRadius: 'var(--radius-lg)' }} /></Card>
```

**Padding:** `none` · `sm` 12px · `md` 16px (default) · `lg` 24px
**Shadow:** `none` · `xs` · `sm` (default, for dashboard boxes) · `md` (dropdowns, popovers)
**Clickable:** pass `onClick` to get hover border darkening + pointer cursor
