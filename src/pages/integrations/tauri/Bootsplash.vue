<script setup lang="ts">
import SplashPreview from '@/components/demos/SplashPreview.vue'
import SplashGallery from '@/components/demos/SplashGallery.vue'
import PropsTable from '@/components/PropsTable.vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import PageHeader from '@/components/PageHeader.vue'
import DesktopOnlyNote from '@/components/guide/integrations/DesktopOnlyNote.vue'
import type { PropDef } from '@/components/PropsTable.vue'

const code = 'rounded bg-surface-container-high px-1.5 py-0.5 text-primary'

const durationCode = `// A set time: the bar fills by itself over 3 s, then the app's window shows
// (or later, if it isn't ready by then)
Splash::new().title("Acme Studio").duration(Duration::from_secs(3)).show(app.handle())?;

// Or as soon as the app is ready: no duration, the bar moves with your steps
let splash = Splash::new().title("Acme Studio").wait_for_renderer(true).show(app.handle())?;
splash.progress(Some(0.4), Some("Opening your library…"));`

const presetCode = `tauri_plugin_m3ui::Splash::new()
    .title("Acme Studio")
    .preset(SplashPreset::Banner)       // Classic, Banner, Minimal, Immersive, Spotlight, Split, Expressive, Aurora
    .indicator(SplashIndicator::Wavy)   // or Linear
    .size(560.0, 300.0)                 // each preset has its own size; change it as you like
    .show(app.handle())?;`

const rustCode = `// src-tauri/src/main.rs
fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_m3ui::init())
        .setup(|app| {
            // At once, before the app's window has loaded its page
            let splash = tauri_plugin_m3ui::Splash::new()
                .title("Acme Studio")
                .logo(include_bytes!("../icons/128x128.png").to_vec(), "image/png")
                .footer(format!("v{}", app.package_info().version))
                .show(app.handle())?;

            // Optional: move the bar from Rust while something loads
            std::thread::spawn(move || {
                splash.progress(Some(0.3), Some("Opening your library…"));
                open_library();
                splash.progress(Some(0.8), Some("Almost there…"));
            });
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running the app");
}`

const confCode = `// tauri.conf.json: the app's window starts hidden; the splash shows it when it's ready
{
  "app": {
    "windows": [
      { "label": "main", "title": "Acme Studio", "width": 1100, "height": 720, "visible": false }
    ]
  }
}`

const rendererCode = `// Rust: Splash::new().wait_for_renderer(true)…

<script setup lang="ts">
import { onMounted } from 'vue'
import { useTauriWindow } from '@m3ui-vue/tauri'

const win = useTauriWindow()

onMounted(async () => {
  win.splashProgress(0.7, 'Syncing projects…')
  await store.loadProjects()
  win.splashDone() // now the window shows, with its data already there
})
<\/script>`

const builder: PropDef[] = [
  { name: '.preset(p)', type: 'SplashPreset', default: 'Classic', description: 'Classic, Banner, Minimal, Immersive, Spotlight, Split, Expressive or Aurora: the layout, with its own window and logo size (see Presets)' },
  { name: '.indicator(i)', type: 'SplashIndicator', default: 'Wavy', description: "M3 Expressive's wavy progress indicator, or Linear" },
  { name: '.title(name)', type: 'impl Into<String>', default: 'product name', description: 'The app name, under the logo' },
  { name: '.logo(bytes, mime) / .logo_url(url)', type: 'Vec<u8>, &str / String', default: "the title's initial", description: 'include_bytes! an icon, or a data:/https: URL' },
  { name: '.logo_size(px)', type: 'u32', default: 'per preset', description: '96 Classic, 72 Banner, 112 Minimal and Immersive, 88 Spotlight, 96 Split, 80 Expressive, 48 Aurora' },
  { name: '.status(text) / .progress(value)', type: 'String / Option<f64>', default: "'' / None", description: 'The first status line and bar (None: indeterminate)' },
  { name: '.footer(text)', type: 'String', default: "''", description: 'A line at the bottom, e.g. the version' },
  { name: '.theme(t)', type: 'SplashTheme', default: 'System', description: "Light, Dark, or the system's (read from the app's window)" },
  { name: '.color(theme, key, value)', type: 'SplashTheme, &str, String', default: 'M3 baseline', description: 'A first-launch color for a scheme (Light, Dark, or System for both): primary, secondaryContainer, surface, onSurface, onSurfaceVariant, primaryContainer, onPrimaryContainer' },
  { name: '.remember(on)', type: 'bool', default: 'true', description: 'Later launches use the colors the app last showed (useTauriWindow keeps them in the app data folder)' },
  { name: '.size(w, h)', type: 'f64, f64', default: 'per preset', description: 'Classic 300 × 340, Banner 520 × 280, Minimal 240 × 240, Immersive 360 × 420, Spotlight 320 × 360, Split 560 × 300, Expressive 320 × 380, Aurora 440 × 300' },
  { name: '.rounded(on)', type: 'bool', default: 'Windows only', description: "28px corners on a transparent window. Ignored on macOS (Tauri's macos-private-api); off on Linux by default, where a window manager without a compositor paints the corners black" },
  { name: '.font_family(css)', type: 'String', default: "'system-ui, sans-serif'", description: "Your app's fonts aren't loaded in the splash" },
  { name: '.duration(d)', type: 'Duration', default: 'none', description: "A set time. The bar fills by itself over it and the splash stays that long, or until the app is ready if that takes longer. Leave it out to go as soon as the app is ready" },
  { name: '.min_duration(d)', type: 'Duration', default: '700 ms', description: "It stays at least this long once shown, so a fast start doesn't flash it" },
  { name: '.handoff_to(label)', type: 'String', default: '"main"', description: 'The window it shows when ready' },
  { name: '.wait_for_renderer(on)', type: 'bool', default: 'false', description: "Hand over at the page's splashDone() instead of when its page has loaded" },
  { name: '.timeout(d)', type: 'Duration', default: '20 s', description: "Shows the app's window anyway after this long" },
  { name: '.show(app)', type: '&AppHandle → Result<SplashHandle>', description: 'Opens it (in setup). The handle: progress(value, status), status(text), handoff()' },
]

const renderer: PropDef[] = [
  { name: 'splashProgress(value, status?)', type: '(number | null, string?) => void', description: 'The bar and status line, from the page (useTauriWindow)' },
  { name: 'splashDone()', type: '() => void', description: "The page is ready: with .wait_for_renderer(true) that's when the window shows" },
  { name: 'rememberSplashColors()', type: '() => void', description: 'Keeps the current colors for the next splash. Automatic when the theme, palette or contrast change' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">Bootsplash</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A small window shown the moment your app starts, with its logo, a loading bar and a status line, that hands over to
        the app's window once that's ready, as Discord's launcher does. The <code :class="code">tauri-plugin-m3ui</code>
        crate opens it from Rust, before any page has loaded, and serves it from its own protocol: the same page as
        <RouterLink to="/integrations/electron/bootsplash" class="text-primary underline">Electron's</RouterLink>, built from
        M3 parts, in your user's theme and palette from the second launch on.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Preview"
      description="The real splash page. Painted with this site's current theme and palette, as an app's splash is from its second launch: switch them from the top bar."
      :code="rustCode"
    >
      <SplashPreview />
    </ComponentDemo>

    <ComponentDemo
      title="Presets"
      description="Eight layouts, each with its own size, all in M3 roles: they follow your palette and light or dark like the rest of the app. The width, height, logo size and colors stay yours to change."
      :code="presetCode"
    >
      <SplashGallery />
    </ComponentDemo>

    <ComponentDemo
      title="A Set Time, or When the App Is Ready"
      description="Give it a duration and the bar fills by itself over that long (it still waits for the app if that's slower); leave it out and it goes as soon as the app is ready, with the bar on your steps or indeterminate."
      :code="durationCode"
    >
      <DesktopOnlyNote icon="play_circle">Try both in the preview above: Play a start, or Fill in 3 s.</DesktopOnlyNote>
    </ComponentDemo>

    <ComponentDemo
      title="The App's Window Starts Hidden"
      description="The splash shows it when its page has loaded (or when the page says so), after min_duration."
      :code="confCode"
    >
      <DesktopOnlyNote icon="verified_user">
        Needs the plugin's <code>m3ui:default</code> permission in the window's capability (see
        <RouterLink to="/integrations/tauri">Setup</RouterLink>) for the page's half.
      </DesktopOnlyNote>
    </ComponentDemo>

    <ComponentDemo
      title="Ready When the Page Is"
      description="To show the window with its first data already loaded, let the page say when, and drive the bar meanwhile."
      :code="rendererCode"
    >
      <DesktopOnlyNote icon="hourglass_top">Desktop only: the playground runs a pretend start (<code>M3_SPLASH=0</code> skips it).</DesktopOnlyNote>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Splash (Rust)</h3>
    <PropsTable :props="builder" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">From the page (useTauriWindow)</h3>
    <PropsTable :props="renderer" />

    <ComponentPager current="Bootsplash" />
  </div>
</template>
