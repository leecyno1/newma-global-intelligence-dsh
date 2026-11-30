window.__ModuleLoader__.load({
  id: 'newma-global-dsh',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const panelId = 'newma-global'
    const origin = 'http://127.0.0.1:18952'
    function WorkspacePanel() {
      const [status, setStatus] = React.useState('')

      async function checkConnection() {
        setStatus('正在检查本机服务…')
        try {
          const response = await fetch('/newma-global/health', {
            method: 'POST',
            headers: { 'X-Newma-Connection-Check': '1' },
            cache: 'no-store',
            signal: AbortSignal.timeout(3000),
          })
          if (!response.ok) throw new Error('Service unavailable')
          setStatus('全球情报只读入口可用。指标覆盖以页面来源回执为准。')
        } catch {
          setStatus('只读入口不可用。请确认配套独立服务已启动并监听 ' + origin + '，再重试。')
        }
      }

      return h('section', {
        'aria-labelledby': panelId + '-title',
        style: { padding: '24px', overflow: 'auto', overflowWrap: 'anywhere', color: 'var(--dsw-alias-label-primary)' },
      },
      h('h1', { id: panelId + '-title' }, '全球情报'),
      h('p', null, '先启动本机服务（' + origin + '）。工作区在新标签页打开。'),
      h('button', { type: 'button', onClick: checkConnection, disabled: status === '正在检查本机服务…' }, '检查连接'),
      h('p', { role: 'status' }, status),
      h('a', {
        href: origin + '/fed-observations.html',
        target: '_blank',
        rel: 'noopener noreferrer',
        style: { color: 'var(--dsw-alias-label-primary)', textDecoration: 'underline' },
      }, '美国利率与宏观数据'))
    }

    function SidebarIcon() {
      return h('span', { 'aria-hidden': true, style: { fontSize: '0.9em' } }, '宏')
    }

    function apply(ctx) {
      const removeSidebar = ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
        name: 'sidebar.panellist', id: panelId, order: 25, label: '全球情报',
      }, SidebarIcon))
      const removePanel = ctx.slots.inject('main', () => ctx.slots.register({
        name: 'main', key: panelId,
      }, WorkspacePanel))

      return () => {
        if (typeof removePanel === 'function') removePanel()
        if (typeof removeSidebar === 'function') removeSidebar()
      }
    }

    const inject = ['slots']
    apply.inject = inject
    return { apply, inject }
  },
})
