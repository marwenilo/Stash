The resizable dashboard widget wrapper. Provides the drag-handle header (with emoji icon + title + optional actions) and a scrollable body. Used for Tabs, Todos, Scratchpad, Music, People, and Time boxes.

```jsx
<DashboardBox title="Tabs" icon="🔗" actions={<button>Open all</button>}>
  <TabsContent />
</DashboardBox>

<DashboardBox title="Todos" icon="✅">
  <TodosContent />
</DashboardBox>

<DashboardBox title="Scratchpad" icon="📝">
  <textarea style={{ width:'100%', height:'100%', border:'none', outline:'none' }} />
</DashboardBox>
```

**Header:** always renders; has `.drag-handle` class for react-grid-layout's drag config
**Body:** `flex:1`, `overflow:auto`, padded — content fills available height
**Actions:** right-aligned slot for small ghost buttons (e.g. "Open all", visibility toggle)
