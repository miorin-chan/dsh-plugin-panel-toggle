import { clickControl, pluginsButtonFor, pluginsPanel, q, revealTarget, type Page, type Pilot } from '@miorin/dsh-plugin-shots'

const fixture = '@miorin/dsh-plugin-panel-toggle'
const panelHeader = q('[data-plugin-panel] [data-plugin-bar]')
const card = q(`[data-plugin-package="${fixture}"]`)
const installedHeadingFor = (title: string) => `(() => {
  const panel = (${pluginsPanel});
  const item = (${card});
  if (!panel || !item) return null;
  const matches = [...panel.querySelectorAll('*')].filter(el => !el.contains(item) && el.innerText?.trim() === ${JSON.stringify(title)});
  return matches.at(-1) ?? null;
})()`
const workspaceComposer = q('[contenteditable="true"]')

async function pressToggle(page: Page) {
  const mac = await page.eval('navigator.platform.startsWith("Mac")')
  const modifiers = 8 | (mac ? 4 : 2)
  for (const type of ['keyDown', 'keyUp']) {
    await page.session.send('Input.dispatchKeyEvent', {
      type, key: '<', code: 'Comma', modifiers, windowsVirtualKeyCode: 188,
    })
  }
}

const pilot: Pilot = {
  locales: ['zh', 'en'],
  scenes: [{
    id: 'main',
    async capture(page, { locale, pick }) {
      const pluginsButton = pluginsButtonFor(locale)
      const installedHeading = installedHeadingFor(pick('已安装插件', 'Installed plugins'))
      const taskButton = q(pick('nav[aria-label="全局面板"] button[aria-label="自动化任务"]', 'nav[aria-label="Global panels"] button[aria-label="Automation tasks"]'))
      await page.waitFor(`Boolean((${workspaceComposer})?.getClientRects().length) && !(${pluginsPanel})`)
      await clickControl(page, taskButton, 'Scheduled Tasks sidebar entry')
      const activeTaskPanel = `(${taskButton})?.getAttribute('aria-current') === 'page' && !(${pluginsPanel})`
      const previous = await page.waitFor(`${activeTaskPanel} && (${taskButton}).getAttribute('aria-label')`)
      await pressToggle(page)
      await page.waitFor(`(${pluginsButton})?.getAttribute('aria-current') === 'page' && Boolean(${pluginsPanel})`)
      await pressToggle(page)
      const returned = await page.waitFor(`${activeTaskPanel} && (${taskButton}).getAttribute('aria-label')`)
      await pressToggle(page)
      const opened = await page.waitFor(`(() => {
        const launcher = (${pluginsButton});
        const header = (${panelHeader});
        const card = document.querySelector('[data-plugin-package="${fixture}"]');
        const title = header?.querySelector('h1')?.innerText.trim();
        if (launcher?.getAttribute('aria-current') !== 'page' || title !== ${JSON.stringify(pick('插件', 'Plugins'))} || !card) return false;
        return { activePanel: launcher.getAttribute('aria-label'), heading: title,
          plugin: card.querySelector('button[aria-describedby]')?.innerText.trim(), status: card.dataset.pluginStatus };
      })()`)
      await revealTarget(page, card)
      return { finder: card, frame: [installedHeading, card], padding: 20, witness: { previous, returned, opened } }
    },
  }],
}
export default pilot
