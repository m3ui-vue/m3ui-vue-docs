import type { DrawerSection, DrawerItem, SpotlightResult, ShapeName } from '@m3ui-vue/m3ui-vue'
import { msg, tr } from '@/i18n'
import { examples } from '@/examples/registry'

export const iconMap: Record<string, string> = {
  MWaveform: 'graphic_eq', MKeyframeTimeline: 'view_timeline',
  MSankey: 'account_tree', MFunnel: 'filter_alt', MActivityRings: 'target', MTreemap: 'team_dashboard', MSunburst: 'donut_small', MHeatmap: 'grid_on', MTextClamp: 'short_text', MCurveEditor: 'line_curve', MGradientEditor: 'gradient', MTextAnnotator: 'ink_highlighter', MDurationField: 'timelapse', MInlineEdit: 'edit_note', MQueryField: 'manage_search', MKnob: 'tune', MTransformBox: 'transform', MEqualizer: 'equalizer', MImageAnnotator: 'draw_abstract', MWatermark: 'branding_watermark',
  MScrollField: 'swipe_vertical', MDragHandle: 'drag_handle', MSwipeToDismiss: 'swipe_left', MSwipeActions: 'swipe_left_alt', MVirtualGrid: 'grid_view', MScrollSpy: 'toc', MCascader: 'view_column', MPropertyGrid: 'tune', MZoomable: 'zoom_in', MSelectionBox: 'select_all', MResizable: 'open_in_full', MTreeSelect: 'account_tree', MGauge: 'speed', MMascot: 'mood', MWeatherStrip: 'partly_cloudy_day', MDeviceTile: 'devices', MThermostatDial: 'thermostat', MTransition: 'animation', MRouteTransition: 'transition_slide', MContainerTransform: 'open_in_full', useContainerTransform: 'open_in_full', MButton: 'smart_button', MIconButton: 'touch_app', MFab: 'add_circle', MFabMenu: 'apps',MSplitButton: 'call_split', MButtonGroup: 'view_week', MSegmentedButton: 'toggle_on', MToggleButton: 'change_circle', MCopyButton: 'content_copy', MExportButton: 'file_download',
  MTextField: 'edit', MForm: 'fact_check', MFormRenderer: 'dynamic_form', MFormBuilder: 'build', Validators: 'rule', MSelect: 'arrow_drop_down_circle', MMultiSelect: 'checklist', MAutocomplete: 'search', MMultiAutocomplete: 'filter_list', MTagInput: 'sell', MCheckbox: 'check_box', MSwitch: 'toggle_on',
  MRadioGroup: 'radio_button_checked', MSlider: 'tune', MSeekBar: 'line_start_circle', MRating: 'star_half', MCreditCardInput: 'credit_card', MPosKeypad: 'dialpad', MBeforeAfter: 'compare', MSeatMap: 'event_seat', MOrderTicket: 'receipt_long', MReceipt: 'receipt', MProductConfigurator: 'tune', MAvailabilityCalendar: 'date_range', MSlotPicker: 'event_available', MTicket: 'confirmation_number', MCandlestickChart: 'candlestick_chart', MOrderBook: 'menu_book', MMortgageCalculator: 'calculate', MBodyMap: 'accessibility_new', MOdontogram: 'dentistry', MVitalsChart: 'monitor_heart', MQuiz: 'quiz', MCertificate: 'workspace_premium', MDatePicker: 'calendar_today',
  MDatePickerModal: 'event', MDateRangePickerModal: 'date_range', MDatePickerInline: 'calendar_month', MDateRangePickerInline: 'calendar_view_week',
  MTimePicker: 'schedule', MTimePickerModal: 'schedule', MTimePickerInline: 'schedule', MTimeScroll: 'more_time',
  MColorPicker: 'palette', MColorPickerModal: 'palette',
  MAlert: 'warning', useToast: 'chat_bubble', useConfirm: 'help', useUndo: 'undo', useHotkeys: 'keyboard', useFormat: 'translate', useAnnounce: 'record_voice_over', MAvatarGroup: 'group', MVirtualList: 'format_list_bulleted', MReactions: 'add_reaction', MCommentThread: 'forum', useNotification: 'notifications_active',
  MDialog: 'open_in_new', MConfirmDialog: 'help', MPermissionPrompt: 'shield_person', MSplash: 'rocket_launch', MTooltip: 'info', MLabel: 'label',
  MProgressBar: 'linear_scale', MPageProgress: 'route', MCircleProgressBar: 'donut_large', MSpinner: 'progress_activity', MLoadingIndicator: 'blur_on', MPullToRefresh: 'swipe_down_alt', MExpansionPanel: 'expand_more', MCollapse: 'unfold_less', MNotificationCenter: 'notifications', MSnackbarHost: 'call_to_action',
  MCard: 'crop_square', MChip: 'label', MBadge: 'notifications', MAvatar: 'account_circle',
  MIcon: 'emoji_symbols', MDivider: 'horizontal_rule', MStatCard: 'analytics', MHeroStat: 'finance_chip', MStatStrip: 'view_column', MShapeIcon: 'interests', MAnimatedNumber: 'pin', MCountdown: 'timer', MTypewriter: 'keyboard', MMeterGroup: 'stacked_bar_chart', MCalendarHeatmap: 'calendar_view_month', MPhoneInput: 'call', MMentionField: 'alternate_email', MCronField: 'event_repeat', MCountrySelect: 'public', MTimezoneSelect: 'travel_explore', MSparkline: 'show_chart', MTimeline: 'timeline', MTrackingTimeline: 'local_shipping', MTransactionList: 'receipt_long', MBudgetBar: 'savings', MCardWallet: 'wallet',
  MSkeleton: 'rectangle', MEmptyState: 'inbox', MTree: 'account_tree', MList: 'list',
  MEmoji: 'sentiment_satisfied', MEmojiButton: 'add_reaction', MEmojiSelector: 'emoji_emotions',
  MTabs: 'tab', MMenu: 'menu', MMenuBar: 'menu_open', MContextMenu: 'more_vert', MBreadcrumbs: 'chevron_right',
  MStepper: 'format_list_numbered', MPagination: 'last_page', MLink: 'link', MNavigationBar: 'bottom_navigation', MShortNavigationBar: 'dock_to_bottom',
  MNavigationDrawer: 'side_navigation', MNavigationRail: 'dock_to_left',
  MToolbar: 'toolbar', MTopAppBar: 'web_asset', MSearchBar: 'search', MSearchField: 'search', MAppBarWithSearch: 'manage_search', MAppBarRow: 'more_horiz', MAppBarColumn: 'more_vert',
  MContainer: 'crop_free', MGrid: 'grid_view', MStack: 'view_agenda', MFlex: 'view_stream',
  MSpacer: 'space_bar', MCenter: 'center_focus_strong', MBox: 'check_box_outline_blank',
  MSplitter: 'vertical_split', MMasonry: 'dashboard', MDashboardGrid: 'dashboard_customize', MAppLayout: 'view_sidebar', MScaffold: 'web_asset', useWindowSizeClass: 'devices', MNavigationSuite: 'responsive_layout', MListDetail: 'view_list', MSupportingPane: 'view_column_2',
  MScrollable: 'swap_vert', MFullscreen: 'fullscreen', MOverlay: 'filter_none',
  MText: 'text_fields', MTitle: 'title', MSubtitle: 'subtitles', MKbd: 'keyboard', MSection: 'view_day',
  MResponsive: 'devices', MRelative: 'photo_size_select_large', MSticky: 'push_pin',
  MAbsolute: 'open_with', MAspectRatio: 'aspect_ratio', MShape: 'interests', MFixed: 'picture_in_picture', MFooter: 'call_to_action',
  MResult: 'check_circle', MDateRangePicker: 'date_range', MAppBar: 'web', MBottomAppBar: 'bottom_navigation',
  MNumberField: 'pin', MMaskField: 'password', MPinInput: 'dialpad', MPasswordMeter: 'security', MSignaturePad: 'draw', MRelativeTime: 'schedule', MQRCode: 'qr_code_2', MParticles: 'grain', MBarcode: 'barcode', MCarousel: 'view_carousel', MSimpleCarousel: 'view_carousel',
  MChatBubble: 'chat_bubble', MBottomSheet: 'drag_handle', MBottomSheetScaffold: 'vertical_split', MSideSheet: 'dock_to_right', MLoadingOverlay: 'hourglass_top', MWindow: 'picture_in_picture', MBar: 'web_asset',
  MTable: 'table_chart', MDataTable: 'table_view', MFilterBuilder: 'filter_alt', MTreeTable: 'account_tree', MVirtualTable: 'view_list', MSpreadsheet: 'grid_on',
  MFileUpload: 'upload_file', MImageCropper: 'crop', MDragDropList: 'drag_indicator', MTransferList: 'swap_horiz',
  MScheme: 'format_paint', MHotkeys: 'keyboard', MInfiniteScroll: 'all_inclusive', MTour: 'tour', MTourBeacon: 'fiber_new', MTourChecklist: 'checklist', useTour: 'tour', useDevice: 'devices',
  MCodeEditor: 'code', MDiffViewer: 'difference', MJsonEditor: 'data_object', MJsonViewer: 'data_array',
  MMarkdown: 'article', MTerminal: 'terminal', MRichTextEditor: 'format_bold',
  MCalendar: 'calendar_month', MScheduler: 'event_note', MKanban: 'view_kanban',
  MCommandPalette: 'keyboard_command_key', MSpotlightSearch: 'search', MChart: 'bar_chart', MMap: 'map', MShader: 'gradient',
  MMapMarker: 'location_on', MMapPopup: 'chat_bubble', MMapGeoJson: 'polyline', MMapCluster: 'bubble_chart', MMapRoute: 'route', MMapControl: 'tune', MMapLayers: 'layers', MMapBaseLayers: 'satellite_alt', MMapIdentify: 'info', MMapFeatureInfo: 'list_alt', MMapHover: 'arrow_selector_tool', MMapMeasure: 'straighten', MMapDraw: 'draw', MMapFilter: 'filter_alt', MMapSearch: 'travel_explore', MAddressField: 'home_pin',
  MVideoPlayer: 'smart_display', MAudioPlayer: 'music_note', MAudioRecorder: 'mic', MCameraCapture: 'photo_camera', MQRScanner: 'qr_code_scanner', useMediaPlayer: 'play_circle', MPdfViewer: 'picture_as_pdf', MPdfSigner: 'signature', usePdf: 'description', MFlow: 'account_tree', MFlowNode: 'crop_square', MFlowHandle: 'radio_button_checked', MFlowControls: 'zoom_in', MFlowMinimap: 'picture_in_picture', useFlow: 'account_tree', MGantt: 'view_timeline', MResourceTimeline: 'calendar_view_week', MGanttControls: 'tune', useGantt: 'view_timeline', MFloorPlan: 'table_restaurant', MFloorPlanToolbar: 'construction', MFloorPlanInspector: 'tune', MFloorPlanLegend: 'legend_toggle', useFloorPlan: 'table_restaurant', MPrice: 'sell', MQuantityStepper: 'exposure', MProductCard: 'shopping_bag', MCartItem: 'shopping_cart', MOrderSummary: 'receipt_long', MDrawCanvas: 'draw', MDrawToolbar: 'stylus', MDrawLayers: 'layers', useDrawing: 'draw', MFunctionPlot: 'monitoring', MMatrix: 'data_array', MStatsSummary: 'functions', MHistogram: 'equalizer', MBoxPlot: 'candlestick_chart', MMath: 'function', MMathField: 'calculate', useMathExpr: 'function', MNumberLine: 'linear_scale', MUnitCircle: 'radio_button_unchecked', MFractionBar: 'pie_chart', MCalculator: 'calculate', MTruthTable: 'table_view', useUnits: 'straighten', MPlot3D: 'deployed_code', MVectorField: 'air', MComplexPlane: 'explore', MGeometryBoard: 'architecture', MGraph: 'hub', MProofSteps: 'format_list_numbered', MAutomaton: 'conversion_path', MFlashcard: 'style', MFlashcardDeck: 'stacks', MPeriodicTable: 'science',
  MSpinWheel: 'toys_fan', MRoulette: 'casino', MRouletteTable: 'grid_on', MSlotMachine: 'view_week', MDice: 'casino', MCoinFlip: 'monetization_on', MScratchCard: 'confirmation_number', MPlayingCard: 'style', MBetChip: 'paid', MHealthBar: 'favorite', MExperienceBar: 'military_tech', MCooldown: 'timer', MInventoryGrid: 'backpack', MLogViewer: 'receipt_long', MInfiniteCanvas: 'gesture', MConnectionLayer: 'cable', MContextualToolbar: 'format_shapes', MChatThread: 'forum', MAiMessage: 'chat', MAiMarkdownMessage: 'markdown', MPromptInput: 'edit_note', MSuggestionChips: 'lightbulb', MThinking: 'psychology', MToolCallCard: 'build', MModelSelector: 'model_training', MTokenMeter: 'data_usage', MSourceCitation: 'format_quote', MCitedText: 'article', MSourceList: 'library_books', MApprovalRequest: 'gpp_maybe', MTaskExecution: 'checklist', MAgentGraph: 'hub', MResponseCompare: 'compare', MConversationTree: 'account_tree', MBranchNavigator: 'alt_route',
  MApiRequest: 'send', MApiResponse: 'move_to_inbox', MNetworkWaterfall: 'network_check', MTestRunner: 'science', MPipelineViewer: 'linear_scale', MShortcutEditor: 'keyboard', MMarquee: 'view_day',
  MGitGraph: 'commit', MHexEditor: 'hexagon', MFileExplorer: 'folder_open', MDockLayout: 'dashboard_customize', MEditorTabs: 'tab',
  MSkillTree: 'account_tree', MLeaderboard: 'leaderboard', MQuestTracker: 'flag', MDialogueBox: 'chat_bubble', MChessboard: 'chess', MAchievementCard: 'trophy', MVirtualGamepad: 'sports_esports', MCharacterStats: 'person', MEquipmentPanel: 'shield_person',
  useTheme: 'dark_mode', useThemeTokens: 'format_paint', useColorPalette: 'palette', useLocale: 'translate', usePageProgress: 'route', useDebounce: 'timer', haptics: 'vibration', useAutoGrow: 'expand', useFullscreen: 'fullscreen', useScrollReveal: 'animation', useScrollSpy: 'toc', useSpring: 'animation', useConfetti: 'celebration', useFireworks: 'flare', useReactions: 'add_reaction', useFieldBg: 'format_color_fill', useMap: 'map', useMapLayers: 'layers', useMapFilter: 'filter_alt',
  'v-ripple': 'touch_app', 'v-reveal': 'animation', 'v-state-layer': 'layers', 'v-tooltip': 'tooltip', 'v-focus-ring': 'center_focus_strong', 'v-scroll-elevation': 'vertical_align_top', 'v-scrollbar': 'unfold_more', 'v-carousel-parallax': 'view_carousel', 'v-long-press': 'touch_app', 'v-swipe': 'swipe', 'v-click-outside': 'ads_click', 'v-skeleton': 'view_day', 'v-sparkle': 'auto_awesome', 'v-tour-step': 'tour',
}

// Top-level groups outside Components (Composables, Directives): one page per entry under
// src/pages/<group>/<name>.vue, routed at /<group>/<lowercased name>.
export const composableNames = ['useTheme', 'useThemeTokens', 'useColorPalette', 'useLocale', 'useFormat', 'useAnnounce', 'useToast', 'useConfirm', 'useUndo', 'useTour', 'useHotkeys', 'useNotification', 'usePageProgress', 'useWindowSizeClass', 'useDevice', 'haptics', 'useDebounce', 'useAutoGrow', 'useFullscreen', 'useSpring', 'useScrollReveal', 'useScrollSpy', 'useConfetti', 'useFireworks', 'useReactions', 'useContainerTransform', 'useFieldBg', 'Validators', 'useMap', 'useMapLayers', 'useMapFilter', 'useMediaPlayer', 'usePdf', 'useFlow', 'useGantt', 'useDrawing', 'useFloorPlan', 'useMathExpr', 'useUnits']
export const directiveNames = ['v-ripple', 'v-state-layer', 'v-tooltip', 'v-focus-ring', 'v-scroll-elevation', 'v-scrollbar', 'v-carousel-parallax', 'v-long-press', 'v-swipe', 'v-click-outside', 'v-skeleton', 'v-sparkle', 'v-reveal', 'v-tour-step']

// Deprecated public components: still documented, flagged in the drawer (and on their page)
export const deprecatedNames = new Set(['MDatePickerModal', 'MDateRangePickerModal', 'MTimePickerModal', 'MColorPickerModal'])

function pages(base: string, names: string[]): DrawerItem[] {
  return names.map(n => ({
    value: `${base}/${n.toLowerCase()}`,
    label: n,
    icon: iconMap[n] ?? 'code',
    to: `${base}/${n.toLowerCase()}`,
    ...(deprecatedNames.has(n) ? { labelClass: 'line-through opacity-70' } : {}),
  }))
}

// One page per component: src/pages/components/<section>/<Component>.vue, routed at
// /components/<section>/<lowercased name> (see router.ts).
function ch(base: string, names: string[]): DrawerItem[] {
  return pages(base, names)
}

export const sections: DrawerSection[] = [
  {
    title: msg('Overview'),
    icon: 'home',
    collapsible: true,
    items: [
      { value: '/', label: tr('Introduction'), icon: 'home', to: '/' },
      { value: '/about', label: tr('About'), icon: 'info', to: '/about' },
      { value: '/community', label: tr('Community'), icon: 'groups', to: '/community' },
    ],
  },
  {
    title: msg('Getting Started'),
    icon: 'rocket_launch',
    collapsible: true,
    items: [
      { value: '/getting-started/create', label: tr('Create a project'), icon: 'rocket_launch', to: '/getting-started/create' },
      { value: '/getting-started/setup', label: tr('Setup'), icon: 'build', to: '/getting-started/setup' },
      { value: '/getting-started/nuxt', label: tr('Nuxt & SSR'), icon: 'dns', to: '/getting-started/nuxt' },
    ],
  },
  {
    title: msg('Guides'),
    icon: 'menu_book',
    collapsible: true,
    items: [
      { value: '/getting-started/i18n', label: 'i18n', icon: 'translate', to: '/getting-started/i18n' },
      { value: '/getting-started/rtl', label: tr('Right to left'), icon: 'format_textdirection_r_to_l', to: '/getting-started/rtl' },
      { value: '/getting-started/testing', label: tr('Testing'), icon: 'science', to: '/getting-started/testing' },
      { value: '/getting-started/plugins', label: tr('Plugins'), icon: 'extension', to: '/getting-started/plugins' },
      { value: '/getting-started/ai', label: tr('AI agents'), icon: 'smart_toy', to: '/getting-started/ai' },
    ],
  },
  {
    title: msg('Integrations'),
    icon: 'extension',
    collapsible: true,
    items: [
      { value: '/integrations/capacitor', label: 'Capacitor', icon: 'smartphone', to: '/integrations/capacitor' },
      { value: '/integrations/electron', label: 'Electron', icon: 'desktop_windows', to: '/integrations/electron',
        children: [
          { value: '/integrations/electron/mtitlebar', label: 'MTitleBar', icon: 'web_asset', to: '/integrations/electron/mtitlebar' },
          { value: '/integrations/electron/useelectronwindow', label: 'useElectronWindow', icon: 'function', to: '/integrations/electron/useelectronwindow' },
          { value: '/integrations/electron/bootsplash', label: 'Bootsplash', icon: 'hourglass_top', to: '/integrations/electron/bootsplash' },
        ] },
      { value: '/integrations/tauri', label: 'Tauri', icon: 'desktop_windows', to: '/integrations/tauri',
        children: [
          { value: '/integrations/tauri/mtitlebar', label: 'MTitleBar', icon: 'web_asset', to: '/integrations/tauri/mtitlebar' },
          { value: '/integrations/tauri/usetauriwindow', label: 'useTauriWindow', icon: 'function', to: '/integrations/tauri/usetauriwindow' },
          { value: '/integrations/tauri/bootsplash', label: 'Bootsplash', icon: 'hourglass_top', to: '/integrations/tauri/bootsplash' },
        ] },
    ],
  },
  {
    title: msg('Components'),
    icon: 'widgets',
    collapsible: true,
    items: [
      { value: '/components/buttons', label: tr('Buttons'), icon: 'smart_button', to: '/components/buttons',
        children: ch('/components/buttons', ['MButton', 'MIconButton', 'MFab', 'MFabMenu', 'MSplitButton', 'MButtonGroup', 'MSegmentedButton', 'MToggleButton', 'MCopyButton', 'MExportButton']) },
      { value: '/components/inputs', label: tr('Inputs'), icon: 'input', to: '/components/inputs',
        children: ch('/components/inputs', ['MForm', 'MFormRenderer', 'MFormBuilder', 'MTextField', 'MNumberField', 'MMaskField', 'MDurationField', 'MInlineEdit', 'MPinInput', 'MPosKeypad', 'MCreditCardInput', 'MPhoneInput', 'MProductConfigurator', 'MPasswordMeter', 'MSignaturePad', 'MSelect', 'MMultiSelect', 'MAutocomplete', 'MMultiAutocomplete', 'MTreeSelect', 'MCascader', 'MTagInput', 'MMentionField', 'MCronField', 'MCountrySelect', 'MTimezoneSelect', 'MSearchField', 'MQueryField', 'MCheckbox', 'MSwitch', 'MRadioGroup', 'MSlider', 'MKnob', 'MSeekBar', 'MScrollField', 'MRating', 'MDatePicker', 'MDatePickerModal', 'MDateRangePicker', 'MDateRangePickerModal', 'MDatePickerInline', 'MDateRangePickerInline', 'MAvailabilityCalendar', 'MSlotPicker', 'MTimePicker', 'MTimePickerModal', 'MTimePickerInline', 'MTimeScroll', 'MColorPicker', 'MColorPickerModal', 'MThermostatDial', 'MDeviceTile']) },
      { value: '/components/feedback', label: tr('Feedback'), icon: 'feedback', to: '/components/feedback',
        children: ch('/components/feedback', ['MAlert', 'MDialog', 'MConfirmDialog', 'MPermissionPrompt', 'MSplash', 'MTooltip', 'MLabel', 'MProgressBar', 'MPageProgress', 'MCircleProgressBar', 'MSpinner', 'MLoadingIndicator', 'MPullToRefresh', 'MExpansionPanel', 'MCollapse', 'MNotificationCenter', 'MSnackbarHost']) },
      { value: '/components/data-display', label: tr('Data Display'), icon: 'dashboard', to: '/components/data-display',
        children: ch('/components/data-display', ['MCard', 'MChip', 'MBadge', 'MAvatar', 'MAvatarGroup', 'MIcon', 'MShapeIcon', 'MDivider', 'MStatCard', 'MHeroStat', 'MStatStrip', 'MAnimatedNumber', 'MCountdown', 'MTypewriter', 'MMeterGroup', 'MTransactionList', 'MBudgetBar', 'MCardWallet', 'MGauge', 'MCalendarHeatmap', 'MSparkline', 'MSankey', 'MFunnel', 'MActivityRings', 'MTreemap', 'MSunburst', 'MHeatmap', 'MTimeline', 'MTrackingTimeline', 'MSkeleton', 'MEmptyState', 'MResult', 'MTree', 'MList', 'MVirtualList', 'MVirtualGrid', 'MEmoji', 'MEmojiButton', 'MEmojiSelector', 'MReactions', 'MCarousel', 'MSimpleCarousel', 'MLightbox', 'MBeforeAfter', 'MOrderTicket', 'MReceipt', 'MTicket', 'MCertificate', 'MChatBubble', 'MCommentThread', 'MRelativeTime', 'MTextClamp', 'MWeatherStrip', 'MMascot']) },
      { value: '/components/navigation', label: tr('Navigation'), icon: 'menu_open', to: '/components/navigation',
        children: ch('/components/navigation', ['MTabs', 'MMenu', 'MMenuBar', 'MContextMenu', 'MBreadcrumbs', 'MLink', 'MScrollSpy', 'MStepper', 'MPagination', 'MNavigationBar', 'MShortNavigationBar', 'MNavigationDrawer', 'MNavigationRail', 'MToolbar', 'MContextualToolbar', 'MTopAppBar', 'MBottomAppBar', 'MAppBarRow', 'MAppBarColumn', 'MSearchBar', 'MAppBarWithSearch', 'MAppBar']) },
      { value: '/components/layout', label: tr('Layout'), icon: 'grid_view', to: '/components/layout',
        children: ch('/components/layout', ['MContainer', 'MGrid', 'MStack', 'MSplitter', 'MResizable', 'MTransformBox', 'MDragHandle', 'MMasonry', 'MDashboardGrid', 'MText', 'MTitle', 'MSubtitle', 'MKbd', 'MFlex', 'MSpacer', 'MCenter', 'MBox', 'MSection', 'MResponsive', 'MRelative', 'MAbsolute', 'MFixed', 'MSticky', 'MScrollable', 'MAspectRatio', 'MShape', 'MAppLayout', 'MScaffold', 'MNavigationSuite', 'MListDetail', 'MSupportingPane', 'MFooter', 'MOverlay', 'MFullscreen']) },
      { value: '/components/overlays', label: tr('Overlays'), icon: 'layers', to: '/components/overlays',
        children: ch('/components/overlays', ['MBottomSheet', 'MBottomSheetScaffold', 'MSideSheet', 'MLoadingOverlay', 'MWindow', 'MBar']) },
      { value: '/components/tables', label: tr('Tables'), icon: 'table_chart', to: '/components/tables',
        children: ch('/components/tables', ['MTable', 'MDataTable', 'MTreeTable', 'MVirtualTable', 'MSpreadsheet', 'MFilterBuilder']) },
      { value: '/components/utility', label: tr('Utility'), icon: 'build', to: '/components/utility',
        children: ch('/components/utility', ['MScheme', 'MFileUpload', 'MImageCropper', 'MDragDropList', 'MSwipeToDismiss', 'MSwipeActions', 'MZoomable', 'MInfiniteCanvas', 'MSelectionBox', 'MConnectionLayer', 'MTransferList', 'MTransition', 'MRouteTransition', 'MContainerTransform', 'MHotkeys', 'MInfiniteScroll', 'MWatermark', 'MTour', 'MTourBeacon', 'MTourChecklist']) },
      { value: '/components/editors', label: tr('Editors'), icon: 'code', to: '/components/editors',
        children: ch('/components/editors', ['MCodeEditor', 'MDiffViewer', 'MJsonEditor', 'MJsonViewer', 'MPropertyGrid', 'MLogViewer', 'MMarkdown', 'MTerminal', 'MRichTextEditor', 'MCurveEditor', 'MGradientEditor', 'MTextAnnotator']) },
      { value: '/components/advanced', label: tr('Advanced'), icon: 'auto_awesome', to: '/components/advanced',
        children: ch('/components/advanced', ['MCalendar', 'MScheduler', 'MKanban', 'MCommandPalette', 'MSpotlightSearch', 'MChart', 'MShader', 'MParticles', 'MQRCode', 'MBarcode', 'MSeatMap', 'MCandlestickChart', 'MOrderBook', 'MMortgageCalculator', 'MBodyMap', 'MOdontogram', 'MVitalsChart', 'MQuiz']) },
      { value: '/components/map', label: tr('Map'), icon: 'map', to: '/components/map',
        children: ch('/components/map', ['MMap', 'MMapMarker', 'MMapPopup', 'MMapGeoJson', 'MMapCluster', 'MMapRoute', 'MMapControl', 'MMapLayers', 'MMapBaseLayers', 'MMapIdentify', 'MMapFeatureInfo', 'MMapHover', 'MMapMeasure', 'MMapDraw', 'MMapFilter', 'MMapSearch', 'MAddressField']) },
      { value: '/components/media', label: tr('Media'), icon: 'play_circle', to: '/components/media',
        children: ch('/components/media', ['MVideoPlayer', 'MAudioPlayer', 'MAudioRecorder', 'MWaveform', 'MEqualizer', 'MKeyframeTimeline', 'MCameraCapture', 'MQRScanner', 'MImageAnnotator']) },
      { value: '/components/pdf', label: 'PDF', icon: 'picture_as_pdf', to: '/components/pdf',
        children: ch('/components/pdf', ['MPdfViewer', 'MPdfSigner']) },
      { value: '/components/flow', label: tr('Flow'), icon: 'account_tree', to: '/components/flow',
        children: ch('/components/flow', ['MFlow', 'MFlowNode', 'MFlowHandle', 'MFlowControls', 'MFlowMinimap']) },
      { value: '/components/gantt', label: tr('Gantt'), icon: 'view_timeline', to: '/components/gantt',
        children: ch('/components/gantt', ['MGantt', 'MResourceTimeline', 'MGanttControls']) },
      { value: '/components/draw', label: tr('Drawing'), icon: 'draw', to: '/components/draw',
        children: ch('/components/draw', ['MDrawCanvas', 'MDrawToolbar', 'MDrawLayers']) },
      { value: '/components/math', label: tr('Math'), icon: 'function', to: '/components/math',
        children: ch('/components/math', ['MFunctionPlot', 'MPlot3D', 'MVectorField', 'MComplexPlane', 'MGeometryBoard', 'MGraph', 'MMatrix', 'MProofSteps', 'MNumberLine', 'MUnitCircle', 'MFractionBar', 'MCalculator', 'MTruthTable', 'MAutomaton', 'MStatsSummary', 'MHistogram', 'MBoxPlot', 'MMath', 'MMathField']) },
      { value: '/components/education', label: tr('Education'), icon: 'school', to: '/components/education',
        children: ch('/components/education', ['MFlashcard', 'MFlashcardDeck', 'MPeriodicTable']) },
      { value: '/components/commerce', label: tr('Commerce'), icon: 'storefront', to: '/components/commerce',
        children: ch('/components/commerce', ['MPrice', 'MQuantityStepper', 'MProductCard', 'MCartItem', 'MOrderSummary']) },
      { value: '/components/floorplan', label: tr('Floor plan'), icon: 'table_restaurant', to: '/components/floorplan',
        children: ch('/components/floorplan', ['MFloorPlan', 'MFloorPlanToolbar', 'MFloorPlanInspector', 'MFloorPlanLegend']) },
      { value: '/components/ai', label: tr('AI chat'), icon: 'auto_awesome', to: '/components/ai',
        children: ch('/components/ai', ['MChatThread', 'MAiMessage', 'MAiMarkdownMessage', 'MPromptInput', 'MSuggestionChips', 'MThinking', 'MToolCallCard', 'MModelSelector', 'MTokenMeter', 'MSourceCitation', 'MCitedText', 'MSourceList', 'MApprovalRequest', 'MTaskExecution', 'MAgentGraph', 'MResponseCompare', 'MConversationTree', 'MBranchNavigator']) },
      { value: '/components/devtools', label: tr('DevTools'), icon: 'developer_mode', to: '/components/devtools',
        children: ch('/components/devtools', ['MGitGraph', 'MHexEditor', 'MFileExplorer', 'MDockLayout', 'MEditorTabs', 'MApiRequest', 'MApiResponse', 'MNetworkWaterfall', 'MTestRunner', 'MPipelineViewer', 'MShortcutEditor', 'MMarquee']) },
      { value: '/components/games', label: tr('Games'), icon: 'casino', to: '/components/games',
        children: ch('/components/games', ['MSpinWheel', 'MRoulette', 'MRouletteTable', 'MSlotMachine', 'MDice', 'MCoinFlip', 'MScratchCard', 'MPlayingCard', 'MBetChip', 'MHealthBar', 'MExperienceBar', 'MCooldown', 'MInventoryGrid', 'MEquipmentPanel', 'MCharacterStats', 'MSkillTree', 'MQuestTracker', 'MAchievementCard', 'MLeaderboard', 'MDialogueBox', 'MChessboard', 'MVirtualGamepad']) },
    ],
  },
  {
    title: msg('Composables'),
    icon: 'function',
    collapsible: true,
    items: [
      { value: '/composables', label: tr('All composables'), icon: 'apps', to: '/composables' },
      ...pages('/composables', composableNames),
    ],
  },
  {
    title: msg('Directives'),
    icon: 'bolt',
    collapsible: true,
    items: [
      { value: '/directives', label: tr('All directives'), icon: 'apps', to: '/directives' },
      ...pages('/directives', directiveNames),
    ],
  },
  {
    title: msg('Styles'),
    icon: 'palette',
    collapsible: true,
    items: [
      { value: '/styles/palettes', label: tr('Palettes'), icon: 'color_lens', to: '/styles/palettes' },
      { value: '/styles/colors', label: tr('Colors'), icon: 'format_color_fill', to: '/styles/colors' },
      { value: '/styles/typography', label: tr('Typography'), icon: 'text_fields', to: '/styles/typography' },
      { value: '/styles/shapes', label: tr('Shapes'), icon: 'rounded_corner', to: '/styles/shapes' },
      { value: '/styles/spacing', label: tr('Spacing'), icon: 'straighten', to: '/styles/spacing' },
      { value: '/styles/motion', label: tr('Motion'), icon: 'motion_mode', to: '/styles/motion' },
      { value: '/styles/palette-builder', label: tr('Palette Builder'), icon: 'auto_fix_high', to: '/styles/palette-builder' },
    ],
  },
  {
    title: msg('Examples'),
    icon: 'design_services',
    collapsible: true,
    items: [
      { value: '/examples', label: tr('All examples'), icon: 'apps', to: '/examples' },
      ...examples.map((e) => ({ value: `/examples/${e.id}`, label: e.title, icon: e.icon, to: `/examples/${e.id}` })),
    ],
  },
  {
    title: msg('More'),
    icon: 'info',
    collapsible: true,
    items: [
      { value: '/changelog', label: tr('Changelog'), icon: 'history', to: '/changelog' },
    ],
  },
]

// Flattened, in order, from just the Components section's per-component
// entries — used by ComponentPager for Prev/Next links. Derived from the
// same `sections` the sidebar renders, so it can't drift out of sync.
export const componentPageOrder: { name: string; to: string; section: string }[] =
  sections
    .find((s) => s.title === 'Components')!
    .items.flatMap((item) =>
      (item.children ?? []).map((child) => ({
        name: child.label,
        to: String(child.to),
        section: item.label,
      })),
    )

// Prev/Next order inside each top-level group (overview item excluded), same shape as componentPageOrder.
export const groupPageOrders: { name: string; to: string; section: string }[][] =
  [
    ...(['Composables', 'Directives'] as const).map((title) =>
      sections
        .find((s) => s.title === title)!
        .items.slice(1)
        .map((item) => ({ name: item.label, to: String(item.to), section: tr(title) })),
    ),
    // Each integration's pages, in their own order
    ...sections
      .find((s) => s.title === 'Integrations')!
      .items.map((item) => (item.children ?? []).map((child) => ({ name: child.label, to: String(child.to), section: item.label }))),
  ]

// Flattened once from the same `sections` the sidebar renders, so search
// results and the nav tree can never drift out of sync with each other.
export const searchIndex: SpotlightResult[] = sections.flatMap((section) =>
  section.items.flatMap((item): SpotlightResult[] => {
    const own: SpotlightResult = {
      id: String(item.to ?? item.value),
      title: item.label,
      icon: item.icon,
      category: tr(section.title ?? ''),
    }
    if (!item.children?.length) return [own]
    const children = item.children.map((child): SpotlightResult => ({
      id: String(child.to ?? child.value),
      title: child.label,
      icon: child.icon,
      category: item.label,
    }))
    return [own, ...children]
  }),
)

// Presentation only: how the shell groups the `sections` above into the navigation rail's destinations (each
// rail item opens a panel with its sections). `titles` are section titles; a page belongs to the group whose
// sections hold it. `shape` is the MaterialShapes outline behind the group's icon in the panel header.
export interface NavGroup {
  id: string
  label: string
  icon: string
  shape: ShapeName
  titles: string[]
  /** Where a click on the rail item goes when the panel is docked */
  landing: string
}

export const navGroups: NavGroup[] = [
  { id: 'home', label: tr('Home'), icon: 'home', shape: 'Cookie9Sided', titles: ['Overview', 'More'], landing: '/' },
  { id: 'start', label: tr('Start'), icon: 'rocket_launch', shape: 'Arch', titles: ['Getting Started', 'Guides', 'Integrations'], landing: '/getting-started/create' },
  { id: 'components', label: tr('Components'), icon: 'widgets', shape: 'Clover4Leaf', titles: ['Components'], landing: '/components/buttons' },
  { id: 'composables', label: tr('Composables'), icon: 'function', shape: 'Cookie6Sided', titles: ['Composables'], landing: '/composables' },
  { id: 'directives', label: tr('Directives'), icon: 'bolt', shape: 'SoftBurst', titles: ['Directives'], landing: '/directives' },
  { id: 'styles', label: tr('Styles'), icon: 'palette', shape: 'Flower', titles: ['Styles'], landing: '/styles/palettes' },
  { id: 'examples', label: tr('Examples'), icon: 'design_services', shape: 'Gem', titles: ['Examples'], landing: '/examples' },
]
