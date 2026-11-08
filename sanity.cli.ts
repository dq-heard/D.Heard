import {defineCliConfig} from 'sanity/cli'

export default defineCliConfig({
  api: {
    projectId: '630n408p',
    dataset: 'pivot'
  },
  deployment: {
    /**
     * Enable auto-updates for studios.
     * Learn more at https://www.sanity.io/docs/studio/latest-version-of-sanity#k47faf43faf56
     */
    autoUpdates: true,
  },
})
