/**
 * Client half of dk-dsh-reload.
 *
 * One action in `sidebar.footer.action` — the list the sidebar stacks directly
 * above `sidebar.settings`, which is the account row in the bottom-left corner.
 * The slot seats every occupant in one flex row and hands it only `{ wide }`, so
 * this module renders the same 28px trigger and 15px mark the subscription
 * quota indicator in that row uses and leaves the row's own layout alone: with
 * no margins of its own the glyph sits at the left end, the gauge right beside
 * it, exactly where the sidebar flows its footer actions.
 *
 * Pressing it opens a native modal `<dialog>`: the top layer needs no portal and
 * no help from the sidebar's overflow or transforms. The panel states what this
 * plugin is and offers one guarded action — reloading the page, which is how a
 * client plugin rebuilt since the page loaded reaches the running interface.
 *
 * Nothing here is model-visible. There is no tool, no prompt section and no
 * Session event; every string below is UI copy for the person at the screen,
 * and the long description lives only in `locale/*.json` and `detail/`.
 */
window.__ModuleLoader__.load({
  id: 'dk-dsh-reload',
  factory(require) {
    const React = require('react')
    const h = React.createElement

    /** Locale namespace owned by this module. */
    const NS = 'dk-dsh-reload.client'
    /** The single slot this bundle occupies. */
    const SLOT = 'sidebar.footer.action'
    /** Kept in step with package.json by test/manifest.test.mjs. */
    const VERSION = '0.0.1'

    const messages = {
      en: {
        action: 'Reload button',
        title: 'Reload button',
        intro: 'A small plugin. This refresh glyph sits at the left end of the sidebar foot, directly above your account name, matching the glyph beside it. The panel applies client plugins rebuilt since the page loaded.',
        keySlot: 'Slot',
        keyVersion: 'Version',
        keyContext: 'Session context',
        valueContext: 'Nothing is added to it.',
        reload: 'Reload interface',
        confirmReload: 'Reload now',
        reloadWarning: 'Reloading restarts the page. Unsent input is lost and in-page work is interrupted.',
        cancel: 'Cancel',
        close: 'Close',
      },
      zh: {
        action: '刷新按钮',
        title: '刷新按钮',
        intro: '一个小插件。刷新图标落在侧栏底部、用户名称上方，和旁边的图标同样大小。面板可以应用本次页面加载之后重建过的客户端插件。',
        keySlot: '挂载位置',
        keyVersion: '版本',
        keyContext: '会话上下文',
        valueContext: '不注入任何内容。',
        reload: '刷新界面',
        confirmReload: '确认刷新',
        reloadWarning: '刷新会重新加载页面：未发送的输入会丢失，进行中的界面操作会被打断。',
        cancel: '取消',
        close: '关闭',
      },
    }

    /** The button's glyph: a refresh arrow, drawn at the 15px mark the quota gauge beside it uses. */
    function Icon() {
      return h('svg', {
        className: 'dkr-icon',
        viewBox: '0 0 16 16',
        width: 15,
        height: 15,
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.4,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        'aria-hidden': 'true',
        focusable: 'false',
      },
      h('path', { d: 'M7.03 13.51A5.6 5.6 0 1 1 12.85 10.8' }),
      h('path', { d: 'M14.57 10 12.85 10.8 12.68 12.69' }))
    }

    /**
     * The foot row already seats a 28px quota gauge, so this is the same control:
     * a 28px transparent trigger with a 15px mark and no margins or flex-grow of
     * its own, so it takes its place at the left end of the row and the row's own
     * layout (the sidebar's `.footerActions` flex line) is left untouched.
     */
    const STYLES = `
.dkr-action{display:inline-flex;align-items:center;justify-content:center;flex:none;box-sizing:border-box;width:28px;height:28px;padding:0;border:0;border-radius:6px;background:transparent;color:var(--dsw-alias-label-caption,#8b8f98);font:inherit;cursor:pointer;-webkit-app-region:no-drag}
.dkr-action:hover{background-color:var(--dsw-alias-interactive-bg-hover,rgba(127,127,127,.12));color:var(--dsw-alias-label-primary,#f2f2f2)}
.dkr-action:focus-visible{outline:2px solid var(--dsw-focus-ring-color,var(--dsw-alias-label-primary,currentColor));outline-offset:2px}
.dkr-icon{display:block;width:15px;height:15px;flex:none}
.dkr-dialog{width:min(420px,calc(100vw - 32px));margin:auto;padding:0;border:1px solid var(--dsw-alias-border-l2,rgba(127,127,127,.22));border-radius:var(--dsw-radius-lg,14px);background:var(--dsw-alias-bg-layer-1,#1c1c1e);color:var(--dsw-alias-label-primary,#f2f2f2);box-shadow:0 24px 80px var(--dsw-alias-bg-mask-1,rgba(0,0,0,.5));font-family:inherit;font-size:14px;line-height:1.45}
.dkr-dialog::backdrop{background:var(--dsw-alias-bg-mask-3,rgba(0,0,0,.45))}
.dkr-head{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:16px 18px 6px}
.dkr-title{margin:0;font-size:16px;font-weight:600}
.dkr-close{display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;padding:0;border:0;border-radius:var(--dsw-radius-sm,6px);background:transparent;color:var(--dsw-alias-label-tertiary,#8b8f98);font-size:18px;line-height:1;cursor:pointer}
.dkr-close:hover{background:var(--dsw-alias-interactive-bg-hover,rgba(127,127,127,.14))}
.dkr-body{padding:0 18px 4px}
.dkr-intro{margin:4px 0 12px;color:var(--dsw-alias-label-secondary,#b6b6b6)}
.dkr-rows{display:grid;grid-template-columns:auto 1fr;gap:8px 14px;margin:0 0 12px;font-size:13px}
.dkr-key{margin:0;color:var(--dsw-alias-label-tertiary,#8b8f98)}
.dkr-value{margin:0;color:var(--dsw-alias-label-secondary,#b6b6b6);overflow-wrap:anywhere}
.dkr-value code{font-family:var(--dsw-font-mono,ui-monospace,SFMono-Regular,Menlo,monospace);font-size:12px}
.dkr-warn{margin:0 0 8px;color:var(--dsw-alias-state-warning-primary,#c98a00);font-size:13px}
.dkr-foot{display:flex;justify-content:flex-end;gap:8px;padding:12px 18px 16px}
.dkr-button{padding:6px 14px;border:1px solid var(--dsw-alias-border-l2,rgba(127,127,127,.25));border-radius:var(--dsw-radius-sm,8px);background:transparent;color:var(--dsw-alias-label-primary,#f2f2f2);font:inherit;font-size:13px;cursor:pointer}
.dkr-button:hover{background:var(--dsw-alias-interactive-bg-hover,rgba(127,127,127,.14))}
.dkr-button[data-variant='primary']{border-color:transparent;background:var(--dsw-alias-button-primary-fill,var(--dsw-alias-brand-primary,#247bbf));color:var(--dsw-alias-label-primary-inverted,#fff)}
.dkr-button[data-variant='primary']:hover{filter:brightness(1.08)}
@media(prefers-reduced-motion:reduce){.dkr-button{transition:none}}
`

    /** Install the row and panel styles once per page; the disposer removes them. */
    function installStyles() {
      const element = document.createElement('style')
      element.dataset.dshSidebarLabStyle = ''
      element.textContent = STYLES
      document.head.appendChild(element)
      return () => element.remove()
    }

    function ActionButton({ tr, onOpen }) {
      return h('button', {
        type: 'button',
        className: 'dkr-action',
        title: tr('action'),
        'aria-label': tr('action'),
        'aria-haspopup': 'dialog',
        onClick: onOpen,
      },
      h(Icon, null))
    }

    /** Rows of plain facts; the panel is a test fixture, not a settings page. */
    function Rows({ tr }) {
      const rows = [
        [tr('keySlot'), h('code', null, SLOT)],
        [tr('keyVersion'), h('code', null, VERSION)],
        [tr('keyContext'), tr('valueContext')],
      ]
      return h('dl', { className: 'dkr-rows' }, rows.map(([key, value], index) => h(React.Fragment, { key: index },
        h('dt', { className: 'dkr-key' }, key),
        h('dd', { className: 'dkr-value' }, value))))
    }

    function Panel({ tr, onClose }) {
      const ref = React.useRef(null)
      const [confirming, setConfirming] = React.useState(false)

      React.useEffect(() => {
        const dialog = ref.current
        if (dialog === null) return undefined
        if (!dialog.open) dialog.showModal()
        // `close` covers Escape after `cancel` is cancelled here, and covers a
        // programmatic close; the parent owns whether the panel is mounted.
        const closed = () => onClose()
        const cancelled = event => { event.preventDefault(); onClose() }
        dialog.addEventListener('close', closed)
        dialog.addEventListener('cancel', cancelled)
        return () => {
          dialog.removeEventListener('close', closed)
          dialog.removeEventListener('cancel', cancelled)
          if (dialog.open) dialog.close()
        }
      }, [])

      const buttons = confirming
        ? [
            h('button', { key: 'cancel', type: 'button', className: 'dkr-button', onClick: () => setConfirming(false) }, tr('cancel')),
            h('button', { key: 'reload', type: 'button', className: 'dkr-button', 'data-variant': 'primary', onClick: () => window.location.reload() }, tr('confirmReload')),
          ]
        : [
            h('button', { key: 'close', type: 'button', className: 'dkr-button', onClick: onClose }, tr('close')),
            h('button', { key: 'ask', type: 'button', className: 'dkr-button', onClick: () => setConfirming(true) }, tr('reload')),
          ]

      return h('dialog', {
        ref,
        className: 'dkr-dialog',
        'aria-labelledby': 'dkr-title',
        onClick: event => { if (event.target === ref.current) onClose() },
      },
      h('div', { className: 'dkr-head' },
        h('h2', { className: 'dkr-title', id: 'dkr-title' }, tr('title')),
        h('button', { type: 'button', className: 'dkr-close', 'aria-label': tr('close'), onClick: onClose }, '\u00d7')),
      h('div', { className: 'dkr-body' },
        h('p', { className: 'dkr-intro' }, tr('intro')),
        h(Rows, { tr }),
        confirming ? h('p', { className: 'dkr-warn', role: 'status' }, tr('reloadWarning')) : null),
      h('div', { className: 'dkr-foot' }, buttons))
    }

    function FooterAction({ tr }) {
      const [open, setOpen] = React.useState(false)
      const close = React.useCallback(() => setOpen(false), [])
      return h(React.Fragment, null,
        h(ActionButton, { tr, onOpen: () => setOpen(true) }),
        open ? h(Panel, { tr, onClose: close }) : null)
    }

    return {
      name: 'dk-dsh-reload',
      inject: ['locale', 'slots'],
      apply(ctx) {
        const effect = (register, label) => (typeof ctx.effect === 'function' ? ctx.effect(register, label) : register())

        effect(() => ctx.locale.register(NS, messages), 'dk-dsh-reload: locale')
        const translate = ctx.locale.bind(NS)
        const tr = key => {
          try {
            const text = translate(key)
            if (typeof text === 'string' && text.length > 0 && text !== key) return text
          } catch { /* fall through to the English source copy */ }
          return messages.en[key] ?? key
        }

        effect(installStyles, 'dk-dsh-reload: styles')
        effect(() => ctx.slots.inject(SLOT, () => ctx.slots.register({
          name: SLOT,
          id: 'dk-dsh-reload-action',
          order: 10,
          label: tr('action'),
          locale: NS,
        }, () => h(FooterAction, { tr }))), 'dk-dsh-reload: footer action')
      },
    }
  },
})
