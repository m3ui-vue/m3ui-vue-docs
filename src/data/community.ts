// Community plugins listed on /community. To add yours, open a pull request adding an entry here: a package on
// npm with the `m3ui-vue-plugin` keyword, a README, and components that follow the theme (see /getting-started/plugins).
export interface CommunityPlugin {
  /** npm package name */
  name: string
  /** One sentence: what it adds */
  description: string
  /** Material Symbols icon name */
  icon: string
  /** Who made it (GitHub user or org) */
  author: string
  /** Repository or homepage */
  url: string
}

export const communityPlugins: CommunityPlugin[] = []
