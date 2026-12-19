import { createController } from 'github-chinese/core/controller'
import { zhCN } from 'github-chinese/locales/zh-CN'

// common.js provides EXT and getSettings in the isolated content script world.
let controller
function apply(settings) {
  if (settings?.githubChinese === false) {
    controller?.dispose()
    controller = undefined
  } else if (!controller) {
    controller = createController({
      bundle: zhCN,
      timeLang: 'zh-CN',
      settings: {
        enabled: true, translation: true, excludedPaths: [],
        bilingual: false, bilingualScopes: [], bilingualStyle: 'inline',
        translateTime: true, timeFormat: 'default', translateTitle: true
      },
      customEntries: {},
      isPathExcluded: () => false
    })
  }
}

// A save while the initial read is pending takes precedence.
let changed = false
EXT.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && changes.settings) {
    changed = true
    apply(changes.settings.newValue)
  }
})
getSettings().then(settings => {
  if (!changed) apply(settings)
}).catch(error => console.warn('GitHub 汉化初始化失败', error))
