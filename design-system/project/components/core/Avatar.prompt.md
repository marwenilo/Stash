Circular avatar for people in the People box. Shows a photo if available, otherwise renders colored initials using the person's assigned stash color.

```jsx
<Avatar initials="AK" color="blue" />
<Avatar initials="JD" color="teal" size="lg" />
<Avatar src="https://..." initials="AB" size="md" />

{/* People box row */}
<div style={{ display:'flex', alignItems:'center', gap:10 }}>
  <Avatar initials={person.avatarInitials} color={person.avatarColor} size="sm" />
  <div>
    <div>{person.name}</div>
    <div>{person.role}</div>
  </div>
</div>
```

**Sizes:** `sm` 24px · `md` 32px (default) · `lg` 40px · `xl` 48px
**Fallback:** if no `color` is given, defaults to gray-500 background
