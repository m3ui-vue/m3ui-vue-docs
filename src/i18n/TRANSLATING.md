# Translating the docs

English lives in the pages. `messages/en/**.json` is generated from them (`{ id: English }`, one file per page plus
`shell.json` for the site's chrome and what most pages repeat, and `meta.json` for search results). A translation is
the same file under `messages/<lang>/` with the same ids. Whatever is missing shows in English.

```sh
pnpm i18n sync                       # after editing a page: re-extract English, re-file translations, drop stale ones
pnpm i18n status es                  # what is missing, by file
pnpm i18n missing es pages/HomePage  # the untranslated messages, as JSON
pnpm i18n check                      # placeholders, code, API names and nesting; also part of `pnpm build`
```

`export`, `verify` and `import` (usage at the top of `scripts/i18n.mjs`) split what's missing into batches, for several
translators at once.

To add a language: its id and name in `languages.json`, then its catalogs. The id must be one of the library's
locales (`localeOptions` in `src/composables/useSiteLocale.ts`).

## Rules for a message

- `<0>…</0>`, `<1/>` and `{2}` are markup and values. Keep every one exactly once; they can move within the sentence, and
  keep their nesting. `{0}` may be a number, a name or a word.
- Text inside a tag that is code stays as it is (`<0>useLocale</0>`), and so does anything in `` `backticks` ``. Text inside
  a tag that is emphasis or a link is translated.
- Never translate: component, prop, slot, event and composable names (MButton, modelValue, `#actions`), prop values
  (`outlined`, `'auto'`), code, CSS, file names, commands, package and product names (Material 3, M3 Expressive,
  Compose, Tailwind CSS, Vue, Nuxt, Bambo), and the names of the example apps.
- Keep units (dp, px, ms), numbers, quotes around values, `·`, `→`.
- Some words are both a prop value and prose ("filled button"). In prose translate them; where they name the value,
  leave them.
- Write what a good technical writer would write in that language, not a word-by-word version: natural order, short
  sentences, the same tone (plain, direct, a bit playful in the home page headlines). No additions, no omissions.
- Headings and buttons use the language's own capitalization (sentence case in Spanish, French, Portuguese…).
- Table descriptions are terse fragments with no final period: keep them that way.
- An API term is translated the same way everywhere: use the glossary, and add to it when you settle a new one.

## Glossary

Stay in English in every language: slot, prop, composable, ripple, snackbar, toast, chip, FAB, scrim, layout, token,
tree-shaking, tree-shakeable, SSR, scroll spy, bento, teleport, v-model, locale (the prop), hook, bundle, playground.

### es (neutral Latin American Spanish, addressing the reader as "tú": "Usa", "puedes")

| English | Spanish |
| --- | --- |
| button / icon button / split button / button group | botón / botón de icono / botón dividido / grupo de botones |
| field / text field | campo / campo de texto |
| dialog / sheet / bottom sheet | diálogo / hoja / hoja inferior |
| menu / dropdown | menú / desplegable |
| navigation rail / drawer / app bar | riel de navegación / panel lateral / barra de la app |
| filled / tonal / outlined / elevated / text (variants, in prose) | relleno / tonal / con borde / elevado / de texto |
| state layer / focus ring / touch target | capa de estado / anillo de foco / área táctil |
| surface / container / outline (color roles, in prose) | superficie / contenedor / contorno |
| palette / color scheme / dark mode / seed color | paleta / esquema de color / modo oscuro / color semilla |
| spring / shape morph / motion | resorte / transformación de forma / movimiento |
| default / defaults to X | predeterminado, por defecto / por defecto, X |
| label / placeholder / supporting text / helper text | etiqueta / placeholder / texto de apoyo / texto de ayuda |
| leading / trailing icon | icono inicial / icono final |
| demo / example app | demo / app de ejemplo |
| Exposed (methods on the template ref) | Expuesto |
| trigger (element) | activador |
| overlay | capa superpuesta |
| hover / press / focus / drag | pasar el puntero / presionar / foco / arrastrar |
| children / parent | hijos / padre |
| Fires when / Emitted when | Se emite cuando |
| Props / Slots / Events / Types / Methods (headings) | Props / Slots / Eventos / Tipos / Métodos |
| the prop / the slot, scrim, ripple, locale (gender) | la prop / el slot, el scrim, el ripple, el locale |
| default slot | slot por defecto |
| override | reemplazar |
| custom | propio, personalizado |
| required / disabled | obligatorio / deshabilitado |
| container color | color de contenedor |
| toolbar / top app bar | barra de herramientas / barra superior de la app |
| checkbox / date picker | casilla / selector de fecha |
| library / add | librería / agregar |
| locale preset | locale incluido |
| Setup / Global defaults (page and section names) | Configuración / Valores por defecto globales |
| deprecated / optional | obsoleto / opcional |
| badge / card / tile / item | insignia / tarjeta / mosaico / elemento |
| slider / switch / rating / picker | control deslizante / interruptor / calificación / selector |
| preset / entry point | preajuste / punto de entrada |
| pull to refresh / floor plan | deslizar para actualizar / plano de planta |
| indicator line / docked | línea indicadora / acoplado |
| hue / lightness | matiz / luminosidad |
| Get started / Getting Started | Empezar / Primeros pasos |
| Inputs / Data Display / Overlays / Media / Flow (sections) | Entrada de datos / Visualización de datos / Capas superpuestas / Multimedia / Flujo |
| Expressive (alone: a scheme, a badge) | Expresivo |
| drag handle (lists, sheets) / resize handle, slider and scrollbar thumb | asa / tirador |
| track (slider, scrollbar) / scrollbar | pista / barra de scroll |
| long press / swipe / flick | pulsación larga / deslizar / gesto rápido |
| overflow menu / breadcrumbs | menú de desbordamiento / ruta de navegación |
| edge / handle (flow, graph) | arista / punto de conexión |
| tour / dashboard / timeline | recorrido / panel de datos / línea de tiempo |
| side sheet / pane / title bar | hoja lateral / panel / barra de título |
| template ref / haptic feedback | ref de template / respuesta háptica |
| accent color / reduced motion | color de énfasis / movimiento reducido |
| chart / plot | gráfico / gráfica |
| toggle button | botón de alternancia |
| handler, listener, canvas, splash, spinner, skeleton (the component) | igual que en inglés |
| keyframe / clip / playhead | fotograma clave / clip / cabezal |
| region / trim (waveform) | región / recorte |
| preamp / gain / band | preamplificador / ganancia / banda |
| knob / detent / tick | perilla / muesca / marca |
| color stop / tone curve | parada de color / curva de tonos |
| funnel stage / drop-off | etapa / abandono |
| treemap / sunburst / heatmap | mapa de árbol / gráfico de anillos / mapa de calor |
| watermark | marca de agua |

### fr (français international, on s'adresse au lecteur avec « vous » : « Utilisez », « vous pouvez »)

Typography:

- Quotation marks in prose are « … ». Quotes around a value, a string or code stay as in English (`'auto'`, `"modal"`).
- A no-break space (U+00A0) goes before `:` `;` `!` `?` `»` `%` and after `«`. The apostrophe is `’`.
- No space before a unit attached in English (`12dp`, `600px`, `300ms`): keep them as they are.
- Sentence case in headings and buttons, accents on capitals (`Événements`, `État`).
- Ellipsis `…`, dashes ` — ` as in English; a colon or a comma often reads better than a dash.
- `{0}` may be a number or a name: avoid agreeing with it (`{0} : copié` rather than `{0} copiée`) and avoid eliding
  before it.
- Say who does it with an infinitive in tables: "Disables the field" → "Désactive le champ" (third person, no final
  period); a button or menu entry is an infinitive ("Enregistrer").
- Possessives of Compose and friends come after the name of the thing: "Compose's prefix" → "prefix de Compose".

| English | French |
| --- | --- |
| button / icon button / split button / button group | bouton / bouton icône / bouton fractionné / groupe de boutons |
| field / text field | champ / champ de texte |
| dialog / sheet / bottom sheet | boîte de dialogue / feuille / feuille inférieure |
| menu / dropdown | menu / liste déroulante (a select), menu déroulant (a menu) |
| navigation rail / drawer / app bar | rail de navigation / panneau latéral / barre d'application |
| filled / tonal / outlined / elevated / text (variants, in prose) | rempli / tonal / avec contour / surélevé / de texte |
| state layer / focus ring / touch target | couche d'état / anneau de focus / cible tactile |
| surface / container / outline (color roles, in prose) | surface / conteneur / contour |
| palette / color scheme / dark mode / seed color | palette / jeu de couleurs / mode sombre / couleur source |
| the seed | la couleur source |
| spring / shape morph / motion | ressort / transformation de forme (verb: se transformer) / mouvement |
| motion scheme | schéma de mouvement |
| default / defaults to X | par défaut / X par défaut |
| label / placeholder / supporting text / helper text | libellé / texte indicatif / texte d'accompagnement / texte d'aide |
| leading / trailing icon | icône de début / icône de fin |
| demo / example app | démo / application d'exemple |
| Exposed (methods on the template ref) | Exposé |
| trigger (element) | déclencheur |
| overlay | superposition, élément superposé |
| hover / press / focus / drag | survol (survoler) / appui (appuyer sur) / focus / glissement (faire glisser) |
| click / tap | cliquer sur / toucher |
| children / parent | enfants / parent |
| Fires when / Emitted when | Émis lorsque |
| Props / Slots / Events / Types / Methods (headings) | Props / Slots / Événements / Types / Méthodes |
| the prop / the slot, scrim, ripple, locale (gender) | la prop / le slot, le scrim, le ripple, la locale |
| gender of the other English words | le composable, le token, le FAB, le chip, le toast, la snackbar, le layout, le hook, le bundle, le playground, le template, le popup |
| default slot | slot par défaut |
| override | remplacer |
| custom | personnalisé, sur mesure |
| required / disabled | obligatoire / désactivé |
| container color | couleur de conteneur |
| toolbar / top app bar | barre d'outils / barre d'application supérieure |
| checkbox / date picker | case à cocher / sélecteur de date |
| library / add | bibliothèque / ajouter |
| locale preset | locale fournie |
| Setup / Global defaults (page and section names) | Configuration / Valeurs par défaut globales |
| deprecated / optional | obsolète / facultatif |
| badge / card / tile / item | badge / carte / tuile / élément |
| slider / switch / rating / picker | curseur / interrupteur / note / sélecteur |
| preset / entry point | préréglage / point d'entrée |
| pull to refresh / floor plan | tirer pour actualiser / plan de salle |
| indicator line / docked | ligne d'indication / ancré |
| hue / lightness / brightness | teinte / clarté / luminosité |
| Get started / Getting Started | Commencer / Premiers pas |
| Inputs / Data Display / Overlays / Media / Flow (sections) | Saisie / Affichage de données / Superpositions / Multimédia / Flux |
| Feedback / Layout / Utility / Commerce (sections) | Retour utilisateur / Mise en page / Utilitaires / Commerce |
| Expressive (alone: a scheme, a badge) | Expressif |
| drag handle (lists, sheets) / resize handle, slider and scrollbar thumb | poignée / poignée |
| track (slider, scrollbar) / scrollbar | piste / barre de défilement |
| long press / swipe / flick | appui prolongé / balayer, balayage / geste rapide |
| overflow menu / breadcrumbs | menu à développer / fil d'Ariane |
| edge / handle (flow, graph) | arête / point de connexion |
| tour / dashboard / timeline | visite guidée / tableau de bord / chronologie |
| side sheet / pane / title bar | feuille latérale / volet / barre de titre |
| template ref / haptic feedback | ref de template / retour haptique |
| accent color / reduced motion | couleur d'accentuation / animations réduites |
| chart / plot | graphique / tracé |
| toggle button | bouton bascule |
| toggle (verb) / a toggle | basculer, activer ou désactiver / un bouton bascule |
| handler / listener | gestionnaire / écouteur |
| canvas, splash, spinner, skeleton (the component) | same as in English |
| divider / accordion, collapsible | séparateur / repliable |
| expand / collapse | développer / réduire (toolbar, panel: déplier / replier) |
| corner / rounded corners | coin / coins arrondis |
| elevation / shadow | élévation / ombre |
| type scale / typography | échelle typographique / typographie |
| tooltip / caret | infobulle / pointe |
| carousel / lightbox | carrousel / visionneuse |
| stepper (quantity) / stepper (steps) | sélecteur de quantité / assistant à étapes |
| undo / redo | annuler / rétablir |
| screen reader / accessible name | lecteur d'écran / nom accessible |
| built-in strings | textes intégrés |
| look | apparence |
| compact window / size class | fenêtre compacte / classe de taille |
| full screen / viewport | plein écran / fenêtre d'affichage |
| form / rule / validation | formulaire / règle / validation |
| at runtime / server-side rendering | à l'exécution / rendu côté serveur |
| scroll / scroll container | faire défiler, défilement / conteneur de défilement |
| app | application |
| wire, wire up | brancher, relier |
| powers v-model:x | alimente v-model:x |
| falls back to | à défaut, … |
| Needs X or later (version) | Nécessite X ou une version ultérieure |
| beyond M3 / a plus (not in the spec) | au-delà de M3 / un plus |
| time picker / clock dial / scroll wheels / keyboard input | sélecteur d'heure / cadran / molettes / saisie au clavier |
| vibrant (time picker) | vibrant |
| inline picker / X laid out in the page | sélecteur intégré / X posé dans la page |
| breakpoint / padding / gap | point de rupture / marge interne / espacement |
| aspect ratio / responsive | proportions / responsive (unchanged) |
| first paint / hydration mismatch | premier affichage / différence d'hydratation |
| bundled / auto-import | inclus dans le bundle / importer automatiquement |
| easing (curve) / staggered | accélération (courbe d'accélération) / en cascade |
| Escape, Enter, Space, arrow keys | Échap, Entrée, Espace, les flèches |
| Phone first | Mobile d'abord |
| resource timeline / Gantt chart / critical path / baseline | chronologie des ressources / diagramme de Gantt / chemin critique / plan de référence |
| node / layer / base map / feature (map) | nœud / calque / fond de carte / entité |
| flashcard / heat map / spaced repetition | carte mémoire / carte de chaleur / répétition espacée |
| proof / unit circle / box plot | démonstration / cercle trigonométrique / boîte à moustaches |
| cooldown / paper doll / achievement / drag and drop | temps de recharge / silhouette d'équipement / succès / glisser-déposer |
| virtualized / syntax highlighting / log viewer | virtualisé / coloration syntaxique / visionneuse de journaux |
| the math family / Math (section) | famille mathématique / Mathématiques |
| Without the font swap (SetupPage heading, linked from NuxtPage) | Sans changement de police visible |
| keyframe / clip / playhead | image clé / clip / tête de lecture |
| region / trim (waveform) | région / découpe |
| preamp / gain / band | préampli / gain / bande |
| knob / detent / tick | bouton rotatif / cran / graduation |
| color stop / tone curve | point de couleur / courbe des tons |
| funnel stage / drop-off | étape / abandon, perte |
| treemap / sunburst / heatmap | carte proportionnelle / graphique en rayons de soleil / carte de chaleur |
| watermark | filigrane |

### pt (Brazilian Portuguese, addressing the reader as "você": "Use", "você pode")

Typography: “ ” around quoted text where the English has them (keep straight quotes around values); no space before `:`, `;`, `?`, `!`; sentence
case in headings and buttons. Post-reform spelling (ideia, frequência). `{0}` may be singular or plural and has no known gender: word around it
("Copiar {0}", "Código de {0}") instead of attaching "o/a" to it. Contract prepositions (no, da, num); never European forms (ecrã, ficheiro, utilizador).

| English | Portuguese |
| --- | --- |
| button / icon button / split button / button group | botão / botão de ícone / botão dividido / grupo de botões |
| field / text field | campo / campo de texto |
| dialog / sheet / bottom sheet | caixa de diálogo / página / página inferior |
| menu / dropdown | menu / lista suspensa (the select's), menu suspenso |
| navigation rail / drawer / app bar | coluna de navegação / gaveta (de navegação) / barra de apps |
| filled / tonal / outlined / elevated / text (variants, in prose) | preenchido / tonal / com contorno / elevado / de texto |
| state layer / focus ring / touch target | camada de estado / anel de foco / área de toque |
| surface / container / outline (color roles, in prose) | superfície / contêiner / contorno |
| palette / color scheme / dark mode / seed color | paleta / esquema de cores / modo escuro / cor semente |
| spring / shape morph / motion | mola / transformação de forma / movimento |
| default / defaults to X | padrão, por padrão / o padrão é X (tables: "padrão: X") |
| label / placeholder / supporting text / helper text | rótulo / placeholder / texto de apoio / texto de ajuda |
| leading / trailing icon | ícone inicial / ícone final |
| demo / example app | demo (a) / app de exemplo |
| Exposed (methods on the template ref) | Exposto |
| trigger (element) | acionador |
| overlay | sobreposição |
| hover / press / focus / drag | passar o cursor / pressionar / foco / arrastar |
| children / parent | filhos / pai |
| Fires when / Emitted when | Emitido quando |
| Props / Slots / Events / Types / Methods (headings) | Props / Slots / Eventos / Tipos / Métodos |
| the prop / the slot, scrim, ripple, locale (gender) | a prop / o slot, o scrim, o ripple, o locale |
| other loanwords (gender) | o chip, o FAB, o token, o toast, o snackbar, o layout, o composable, o hook, o bundle, o tooltip, o card |
| default slot | slot padrão |
| override | substituir |
| custom | próprio, personalizado |
| required / disabled | obrigatório / desativado |
| container color | cor do contêiner |
| toolbar / top app bar | barra de ferramentas / barra de apps superior |
| checkbox / date picker | caixa de seleção / seletor de data |
| library / add | biblioteca / adicionar |
| locale preset | locale incluído |
| Setup / Global defaults (page and section names) | Configuração / Padrões globais |
| deprecated / optional | obsoleto / opcional |
| badge / card / tile / item | selo / card / bloco / item |
| slider / switch / rating / picker | controle deslizante / interruptor / avaliação / seletor |
| preset / entry point | predefinição / ponto de entrada |
| pull to refresh / floor plan | puxar para atualizar / planta baixa |
| indicator line / docked | linha indicadora / acoplado |
| hue / lightness | matiz (o) / luminosidade |
| Get started / Getting Started | Começar / Primeiros passos |
| Inputs / Data Display / Overlays / Media / Flow (sections) | Entrada de dados / Exibição de dados / Sobreposições / Mídia / Fluxo |
| Expressive (alone: a scheme, a badge) | Expressivo |
| drag handle (lists, sheets) / resize handle, slider and scrollbar thumb | alça de arrastar / alça |
| track (slider, scrollbar) / scrollbar | trilho / barra de rolagem |
| long press / swipe / flick | toque longo / deslizar / gesto rápido |
| overflow menu / breadcrumbs | menu de mais opções / trilha de navegação |
| edge / handle (flow, graph) | conexão (in a mathematical graph: aresta) / ponto de conexão |
| tour / dashboard / timeline | tour / dashboard / linha do tempo |
| side sheet / pane / title bar | página lateral / painel / barra de título |
| template ref / haptic feedback | ref de template / feedback tátil |
| accent color / reduced motion | cor de destaque / movimento reduzido |
| chart / plot | gráfico / gráfico |
| toggle button | botão de alternância |
| handler, listener, canvas, splash, spinner, skeleton (the component) | same as in English |
| scroll / scroll lock / focus trap | rolagem, rolar / bloqueio da rolagem / retenção do foco |
| tab / segmented button / list / divider | aba / botão segmentado / lista / divisor |
| click / tap | clique, clicar / toque, tocar |
| delete / remove / save / share / search | excluir / remover / salvar / compartilhar / pesquisar |
| corner radius / elevation / shadow | raio dos cantos / elevação / sombra |
| screen reader / accessible name / keyboard shortcut | leitor de tela / nome acessível / atalho de teclado |
| runtime (at) / build / peer dependency | em tempo de execução / build / peer dependency |
| tooltip, popover, spotlight, debounce, easing, wrapper, playground, swatch → amostra | same as in English, except swatch |
| collapse / expand / dismiss | recolher / expandir / dispensar |
| row / column / grid | linha / coluna / grade |
| step (tour, stepper) / step (slider) | etapa / passo |
| file / user / screen / full screen | arquivo / usuário / tela / tela cheia |
| validation rule / form | regra de validação / formulário |
| sheets (bottom and side together) | páginas inferiores e laterais |
| look / plus (something M3 lacks) | visual / extra |
| built-in (text, palettes, rules) / built-in strings | incluído / textos incluídos |
| X wins over Y | X tem prioridade sobre Y |
| powers v-model:x / falls back to X | é o que faz v-model:x funcionar / na falta dele, X |
| fades (in, out) / settles / bounces / overshoots | aparece com fade, se esmaece / se acomoda / quica / passa do ponto |
| viewport / breakpoint / gap / padding | área visível / breakpoint / espaço / espaçamento |
| aspect ratio / stack (layout) / app shell | proporção / pilha / estrutura do app |
| swatch / color ramp / accent (role) | amostra / escala de cores / destaque |
| stylesheet / source, source code / open source | folha de estilos / código-fonte / open source |
| server-side rendering, server render / hydration / first paint | renderização no servidor / hidratação / primeira pintura |
| request (HTTP) / pull request, issue, commit, branch, merge, diff | solicitação / same as in English |
| browser tab (UI tab is aba) | guia (as in pt.ts) |
| stepper (− 2 +) / stepper (wizard) | controle de quantidade / assistente de etapas |
| docked / inline (pickers) | acoplado |
| time picker / clock dial / scroll wheels / keyboard input | seletor de hora / mostrador de relógio / rodas de rolagem / entrada pelo teclado |
| date range picker / start, end date | seletor de intervalo de datas / data de início, data de término |
| command palette / scheduler / transfer list | paleta de comandos / agenda / lista de transferência |
| radio button / multi-select / searchable | botão de opção / seleção múltipla / com pesquisa |
| canvas (HTML element) / canvas (infinite surface to work on) | canvas / tela |
| node, edge, handle (flow) / vertex, edge (graph theory) | nó, conexão, ponto de conexão / vértice, aresta |
| pan and zoom / pinch / orbit | deslocamento e zoom / pinça / orbitar |
| voice note / flashcard / heat map / streak | mensagem de voz / cartão de estudo / mapa de calor / sequência |
| typeset (formula) / proof / plot (verb) | composta / demonstração / plotar |
| playing card, chip (casino) / scratch card / slot machine | carta, ficha / raspadinha / caça-níqueis |
| phone / phone first | celular / pensado primeiro para o celular |
| tap to flip / roll (digits) | virar / rolar |
| yourself / by hand | por conta própria, à mão (not "você mesmo") |
| composer (chat) | campo de mensagem |
| keyframe / clip / playhead | quadro-chave / clipe / cursor de reprodução |
| region / trim (waveform) | região / corte |
| preamp / gain / band | pré-amplificador / ganho / banda |
| knob / detent / tick | botão giratório / ponto de retenção / marca |
| color stop / tone curve | parada de cor / curva de tons |
| funnel stage / drop-off | etapa / desistência |
| treemap / sunburst / heatmap | mapa de árvore / gráfico de explosão solar / mapa de calor |
| watermark | marca d’água |

### de (Standard German of Germany, addressing the reader as "du", lowercase: "Verwende", "du kannst", "deine App")

Typography and grammar:

- Quotes around words and phrases: „…“ (inner: ‚…‘). Quotes around code values stay as in English (`'auto'`, `mode="modal"`).
- A dash between clauses is a spaced en dash (` – `), never an em dash. Ranges: `0–100`. Ellipsis: `…`.
- Percent with a space: `{0} %`, `70 %`. Other units stay glued as in English: `56dp`, `16px`, `300ms`, `24h`. Prose decimals use a
  comma; versions and values you would type in code keep the point (`0.9`, `1.13.2`).
- Headings and buttons: normal German capitalization (nouns only), no title case. Infinitive for button labels ("Code kopieren"),
  imperative "du" form in running text ("Zieh den Regler"; "Wähle", "Klicke", "Verwende", "Drücke", "Öffne").
- Hyphenate compounds with an API, product or English name, hyphen outside the tag: `<0>rules</0>-Prop`, `M3-Spezifikation`,
  `Compose-Quellcode`, `Material-3-Komponente`, `Tailwind-Klasse`, `v-model-Wert`. Never "die Prop `x`s".
- `{0}` can't take endings: phrase the sentence so it needs none ("Kopieren: {0}", "Schritt {0}"), or put it after a noun
  ("Komponente {0}").
- Table descriptions: noun phrase or third-person verb, no final period. For "Disables the field": "Deaktiviert das Feld".
- Gender-neutral wording where it costs nothing ("die Person", "alle, die …", "Nutzende" only if there is no better way; "du" is usually better).
- When prose quotes text the library itself shows, use its German wording from `src/locales/de.ts` („Uhrzeit auswählen“).

| English | German |
| --- | --- |
| button / icon button / split button / button group | Button (der) / Icon-Button / Split-Button / Button-Gruppe |
| field / text field | Feld / Textfeld |
| dialog / sheet / bottom sheet | Dialog / Sheet (das) / Bottom Sheet (das) |
| menu / dropdown | Menü / Dropdown (das) |
| navigation rail / drawer / app bar | Navigation Rail, Rail (die) / Drawer (der), Navigation Drawer / App-Leiste |
| navigation bar / bottom bar / menu bar | Navigationsleiste / untere Leiste / Menüleiste |
| filled / tonal / outlined / elevated / text (variants, in prose) | gefüllt / tonal / umrandet / erhöht / Text- (Text-Button) |
| state layer / focus ring / touch target | Zustandsebene / Fokusring / Touch-Ziel |
| surface / container / outline (color roles, in prose) | Oberfläche / Container / Kontur |
| palette / color scheme / dark mode / seed color | Palette / Farbschema / Dunkelmodus (light mode: Hellmodus) / Seed-Farbe |
| light and dark | hell und dunkel; „in Hell und Dunkel“ |
| spring / shape morph / motion | Feder / Form-Morphing (verb: morphen) / Bewegung |
| motion scheme / easing / overshoot | Bewegungsschema / Easing / überschwingen |
| default / defaults to X | Standard, Standardwert / standardmäßig X; „Standard: X“ |
| label / placeholder / supporting text / helper text | Beschriftung / Platzhalter / Zusatztext / Hilfetext |
| leading / trailing icon | vorangestelltes / nachgestelltes Icon |
| icon | Icon (das) |
| demo / example app | Demo (die) / Beispiel-App |
| Exposed (methods on the template ref) | Exponiert (verb: stellt bereit) |
| trigger (element) | Auslöser |
| overlay | Overlay (das) |
| hover / press / focus / drag | Hover, darüberfahren / drücken / Fokus / ziehen |
| click / tap / pinch | klicken / tippen / mit zwei Fingern zoomen |
| children / parent | Kindelemente / Elternelement |
| Fires when / Emitted when | Wird ausgelöst, wenn |
| Props / Slots / Events / Types / Methods (headings) | Props / Slots / Events / Typen / Methoden |
| the prop / the slot, scrim, ripple, locale (gender) | die Prop (Plural Props) / der Slot, der Scrim, der Ripple, die Locale |
| gender of the other English terms | das Composable, das Token, das Layout, das Bundle, das Event, das Preset, das Badge, das Popup, der Chip, der Toast, der FAB, der Hook, der Playground, die Snackbar, die Toolbar, die App |
| default slot | Standard-Slot |
| override | überschreiben |
| custom | eigen (preferred), benutzerdefiniert |
| required / disabled | erforderlich (field: Pflichtfeld) / deaktiviert |
| container color | Containerfarbe |
| toolbar / top app bar | Toolbar / obere App-Leiste |
| checkbox / date picker | Kontrollkästchen / Datumsauswahl |
| time picker / color picker / emoji picker | Uhrzeitauswahl / Farbauswahl / Emoji-Auswahl |
| library / add | Bibliothek / hinzufügen |
| locale preset | mitgelieferte Locale |
| Setup / Global defaults (page and section names) | Einrichtung / Globale Standardwerte |
| deprecated / optional | veraltet / optional |
| badge / card / tile / item | Badge / Karte / Kachel / Element (menu, list or navigation: Eintrag) |
| slider / switch / rating / picker | Schieberegler / Schalter / Bewertung / Picker (der); in compounds …auswahl |
| radio button / select / autocomplete | Optionsfeld / Auswahlfeld / Autocomplete-Feld |
| preset / entry point | Preset / Einstiegspunkt |
| pull to refresh / floor plan | Ziehen zum Aktualisieren / Raumplan |
| indicator line / docked | Indikatorlinie / angedockt |
| hue / lightness | Farbton / Helligkeit |
| Get started / Getting Started | Loslegen / Erste Schritte |
| Inputs / Data Display / Overlays / Media / Flow (sections) | Eingaben / Datenanzeige / Overlays / Medien / Flow |
| Expressive (alone: a scheme, a badge) | Expressiv |
| drag handle (lists, sheets) / resize handle, slider and scrollbar thumb | Ziehgriff / Griff |
| track (slider, scrollbar) / scrollbar | Spur / Scrollleiste |
| long press / swipe / flick | langes Drücken / wischen / schnelles Wischen |
| scroll wheel (time scroller) / mouse wheel | Scrollrad / Mausrad |
| overflow menu / breadcrumbs | Überlaufmenü / Breadcrumbs |
| edge / handle (flow, graph) | Verbindung (graph theory: Kante) / Anschluss |
| node | Knoten |
| tour / dashboard / timeline | Tour / Dashboard / Zeitachse |
| side sheet / pane / title bar | Side Sheet / Bereich / Titelleiste |
| panel / popup | Panel (das) / Popup |
| template ref / haptic feedback | Template-Ref (die) / haptisches Feedback |
| accent color / reduced motion | Akzentfarbe / reduzierte Bewegung |
| chart / plot | Diagramm / Plot (der) |
| toggle button | Toggle-Button (verb: umschalten) |
| handler, listener, canvas, splash, spinner, skeleton (the component) | wie im Englischen: Handler, Listener, Canvas (der), Splash, Spinner, Skeleton (das) |
| theme / theming | Theme (das) / Theming |
| two-way state: open / closed / selected / checked / indeterminate | offen / geschlossen / ausgewählt / aktiviert / unbestimmt |
| elevation / corner / corner radius | Elevation / Ecke / Eckenradius |
| stylesheet / utility class | Stylesheet (das) / Utility-Klasse |
| screen reader / accessible name | Screenreader / barrierefreier Name |
| built-in / your own | integriert / eigen, dein eigener |
| snap / step (increment) | einrasten / Schrittweite |
| undo / redo | rückgängig machen / wiederholen (labels: Rückgängig / Wiederholen) |
| crosshair, sparkline, stepper, carousel | Fadenkreuz, Sparkline (die), Stepper (der), Karussell (das) |
| server rendering / hydration | Server-Rendering / Hydration |
| full screen / viewport | Vollbild / Viewport (der) |
| locale string | Text der Locale |
| at runtime | zur Laufzeit |
| spec / guidelines | Spezifikation / Richtlinien |
| powers v-model (end of an event description) | – Grundlage für v-model |
| falls back to X | ersatzweise X (in sentences: fällt auf X zurück) |
| clock dial / keyboard input / typed fields | Zifferblatt / Tastatureingabe / Eingabefelder |
| scroll wheels (time picker) / 24-hour format | Scrollräder / 24-Stunden-Format (`24h` stays: 24h-Format) |
| vibrant (time picker, menus; in prose) | lebhaft |
| landscape / portrait | Querformat / Hochformat |
| divider / gap / padding | Trennlinie / Abstand / Innenabstand |
| grid / stack (layout) / aspect ratio | Raster (CSS: Grid) / Stapel / Seitenverhältnis |
| progress indicator / loading indicator | Fortschrittsindikator / Ladeindikator |
| determinate / wavy | bestimmt / wellenförmig |
| alert (MAlert) / dismiss | Hinweis / schließen (notification: verwerfen) |
| full-screen (adjective) | bildschirmfüllend, im Vollbild |
| app shell / header / footer | App-Gerüst / Header / Footer |
| plural forms | Pluralformen |
| container transform | Container-Transformation |
| first paint / hydration mismatch | erstes Zeichnen / Hydration-Mismatch |
| cookie / request / client hints | Cookie (das) / Anfrage / Client Hints |
| Needs X 1.2.0 (option descriptions) | Braucht X 1.2.0 |
| an explicit prop always wins | eine explizit gesetzte Prop hat immer Vorrang |
| layer (map, drawing) / base map / feature (map) | Ebene / Grundkarte / Objekt |
| marker / pin / identify (map) | Marker / Nadel / Abfrage per Klick |
| baseline / critical path / scheduling (Gantt) | Basisplan / kritischer Pfad / Terminplanung |
| spatial / effects spring | räumliche Feder / Effektfeder |
| staggered | gestaffelt |
| cooldown / skill tree / achievement / leaderboard | Abklingzeit / Talentbaum / Erfolg / Bestenliste |
| paper doll / slot (inventory) / item (game) | Ausrüstungspuppe / Platz / Gegenstand |
| grid (plot, chart) | Gitter |
| keyframe / clip / playhead | Keyframe (der) / Clip (der) / Abspielposition |
| region / trim (waveform) | Bereich / Zuschnitt |
| preamp / gain / band | Vorverstärker / Verstärkung / Band |
| knob / detent / tick | Drehregler / Rastpunkt / Teilstrich |
| color stop / tone curve | Farbstopp / Gradationskurve |
| funnel stage / drop-off | Stufe / Verlust |
| treemap / sunburst / heatmap | Kacheldiagramm / Sunburst-Diagramm / Heatmap |
| watermark | Wasserzeichen |

### pl (standard Polish, addressing the reader as "ty" in lower case: "Użyj", "możesz", "twój"; never "Państwo", never "Pan/Pani")

Typography and grammar:

- Quotes in prose: „…”. Quotes around values or code (`'auto'`, `"filled"`) stay as they are.
- A dash in a sentence is an en dash with spaces: ` – `. Ranges have no spaces: `2–4`. Keep `·`, `→`, `…`.
- Sentence case in headings and buttons. No serial comma before "i" / "oraz" / "lub". Comma before "który", "gdy", "aby", "że".
- Units stay glued as in English (`12dp`, `200ms`). `e.g.` → `np.`, `etc.` → `itp.`
- Don't inflect around `{0}`: rebuild the sentence so the value stands in the nominative or after a colon (`Skopiowano: {0}`,
  `Liczba stron: {0}`, `Krok {0}`). Never write a Polish ending glued to a value or to a code tag (`<0>MButton</0>a`).
- Component, prop and event names in code form are not inflected: put a noun before them ("komponent MButton",
  "prop `variant`") or build the sentence so they stay as they are. A sentence may start with a prop name in lower case.
- Possessives of names: "z Compose", "komponentu MTextField", "Compose'owy" is wrong.
- Buttons, menu items, tooltips: imperative (Zapisz, Kopiuj). Descriptions of props and events: third person or a noun
  phrase ("Wyłącza pole", "Etykieta pola"), no final period.
- English terms that stay: slot (slotu, sloty, slotów), prop (propa, propie, propem; plural propsy, propsów, propsach),
  composable (not inflected; plural composables), snackbar (snackbara, snackbary), toast (toastu, toasty), chip (chipa,
  chipy, chipów), FAB (FAB-u, FAB-y, FAB-ów), scrim (scrimu), layout (layoutu, layouty), token (tokenu, tokeny), bundle
  (masculine), hook (hooka), ripple (not inflected: "efekt ripple"), locale (neuter, not inflected: "to locale", "bieżące
  locale"), v-model (masculine, not inflected).

| English | Polish |
| --- | --- |
| button / icon button / split button / button group | przycisk / przycisk z ikoną / przycisk dzielony / grupa przycisków |
| field / text field | pole / pole tekstowe |
| dialog / sheet / bottom sheet | okno dialogowe / arkusz / arkusz dolny |
| menu / dropdown | menu / lista rozwijana (a panel that isn't a list: rozwijany panel) |
| navigation rail / navigation drawer (drawer) / navigation bar / app bar | kolumna nawigacji / panel nawigacji (panel wysuwany) / pasek nawigacji / pasek aplikacji |
| filled / tonal / outlined / elevated / text (variants, in prose) | wypełniony / tonalny / z obramowaniem / uniesiony / tekstowy |
| elevation / border / corner | uniesienie / obramowanie / róg, narożnik |
| state layer / focus ring / touch target | warstwa stanu / obwódka fokusu / obszar dotykowy |
| surface / container / outline (color roles, in prose) | powierzchnia / kontener / kontur |
| primary / secondary / tertiary (roles, in prose) | główny / drugorzędny / trzeciorzędny |
| palette / color scheme / dark mode / seed color | paleta / schemat kolorów / tryb ciemny / kolor źródłowy |
| color role / dynamic color / type scale | rola koloru / kolor dynamiczny / skala typograficzna |
| spring / shape morph / motion | sprężyna / przekształcanie kształtu (to morph: przekształcać się) / ruch |
| default / defaults to X | domyślny, domyślnie / domyślnie X |
| label / placeholder / supporting text / helper text | etykieta / tekst zastępczy / tekst pomocniczy / tekst pomocy |
| leading / trailing icon | ikona początkowa / ikona końcowa |
| demo / example app | demo / przykładowa aplikacja |
| Exposed (methods on the template ref) | Udostępniane |
| trigger (element) | element wyzwalający |
| overlay | nakładka |
| hover / press / focus / drag | najechanie / naciśnięcie / fokus / przeciąganie |
| children / parent | elementy podrzędne / element nadrzędny |
| Fires when / Emitted when | Emitowane, gdy |
| Props / Slots / Events / Types / Methods (headings) | Propsy / Sloty / Zdarzenia / Typy / Metody |
| the prop / the slot, scrim, ripple, locale (gender) | prop, slot, scrim, ripple: masculine; locale: neuter |
| default slot | slot domyślny |
| override | nadpisać (nadpisuje) |
| custom | własny, niestandardowy |
| required / disabled | wymagany / wyłączony |
| container color | kolor kontenera |
| toolbar / top app bar | pasek narzędzi / górny pasek aplikacji |
| checkbox / radio button / date picker | pole wyboru / przycisk opcji / selektor daty |
| library / add | biblioteka / dodać |
| locale preset | wbudowane locale |
| Setup / Global defaults (page and section names) | Konfiguracja / Globalne wartości domyślne |
| deprecated / optional | przestarzały / opcjonalny |
| badge / card / tile / item | plakietka / karta / kafelek / element |
| tab (component) / browser tab | zakładka / karta przeglądarki |
| slider / switch / rating / picker | suwak / przełącznik / ocena / selektor |
| preset / entry point | preset / punkt wejścia |
| pull to refresh / floor plan | odświeżanie przeciągnięciem / plan sali |
| indicator line / docked | linia wskaźnika / zadokowany |
| hue / saturation / lightness | odcień / nasycenie / jasność |
| Get started / Getting Started | Zacznij / Pierwsze kroki |
| Inputs / Data Display / Overlays / Media / Flow (sections) | Wprowadzanie danych / Prezentacja danych / Nakładki / Multimedia / Diagramy przepływu |
| Buttons / Feedback / Navigation / Utility / Advanced (sections) | Przyciski / Informacje zwrotne / Nawigacja / Narzędzia pomocnicze / Zaawansowane |
| Expressive (alone: a scheme, a badge) | Ekspresywny |
| drag handle (lists, sheets) / resize handle, slider and scrollbar thumb | uchwyt / uchwyt (uchwyt zmiany rozmiaru, uchwyt suwaka) |
| track (slider, scrollbar) / scrollbar | ścieżka / pasek przewijania |
| long press / swipe / flick | długie naciśnięcie / przesunięcie palcem / szybkie przesunięcie |
| overflow menu / breadcrumbs | menu dodatkowych opcji / ścieżka nawigacji |
| edge / handle (flow, graph) | połączenie / punkt połączenia |
| tour / dashboard / timeline | przewodnik / pulpit / oś czasu |
| side sheet / pane / title bar | arkusz boczny / panel / pasek tytułu |
| template ref / haptic feedback | ref szablonu / reakcja haptyczna |
| accent color / reduced motion | kolor akcentu / ograniczony ruch |
| chart / plot | wykres / wykres (funkcji) |
| toggle button | przycisk przełączany |
| handler, listener, canvas (HTML element), splash, spinner, skeleton (the component) | as in English, inflected (handlera, listenera, canvasu) |
| divider / gap / padding | linia oddzielająca / odstęp / odstęp wewnętrzny |
| tooltip / popup (map, field) | dymek / popup (popupu, popupy) |
| breakpoint / viewport | breakpoint (breakpointu, breakpointy) / okno przeglądarki |
| easing curve / duration | krzywa tempa (heading "Easing": Tempo) / czas trwania |
| spatial spring / effects spring | sprężyna przestrzenna / sprężyna efektów |
| motion scheme / reduce motion (the setting) | schemat ruchu / ogranicz ruch |
| time picker / clock dial / scroll wheels / keyboard input | selektor godziny / tarcza zegara / kółka przewijania / wpisywanie z klawiatury |
| vibrant (variant, in prose) | żywy |
| inline (picker laid out in the page) / inline (in text) | w układzie strony, na stronie / w tekście |
| falls back to X | w razie braku używany jest X |
| wins, takes priority over | ma pierwszeństwo przed |
| "Emitted …: powers v-model" | Emitowane … – obsługuje v-model |
| server-side rendering / on the server / hydration (mismatch) | renderowanie po stronie serwera / na serwerze / hydracja (niezgodność hydracji) |
| first paint / cookie | pierwsze wyświetlenie / plik cookie |
| stylesheet / font / utility class | arkusz stylów / czcionka / klasa narzędziowa |
| plugin / module / auto-import | wtyczka / moduł / importować automatycznie |
| optional peer dependency | opcjonalna zależność peer |
| adaptive layout | układ adaptacyjny |
| node (flow) / node, edge (graph theory) / workflow | węzeł / wierzchołek, krawędź / przepływ pracy |
| Gantt chart / critical path / baseline | wykres Gantta / ścieżka krytyczna / plan bazowy |
| seek bar / picture in picture / lock screen | pasek odtwarzania / obraz w obrazie / ekran blokady |
| swatch / stepper (quantity) / stepper (wizard) | próbka / licznik ilości / kreator wieloetapowy |
| table (restaurant) / table (data) | stolik / tabela |
| Needs X 1.2.0 | Wymaga X 1.2.0 |
| canvas (drawing or node surface) / canvas (the HTML element) | płótno / canvas |
| keyframe / clip / playhead | klatka kluczowa / klip / wskaźnik odtwarzania |
| region / trim (waveform) | fragment / przycięcie |
| preamp / gain / band | przedwzmacniacz / wzmocnienie / pasmo |
| knob / detent / tick | pokrętło / zapadka / kreska |
| color stop / tone curve | punkt koloru / krzywa tonalna |
| funnel stage / drop-off | etap / odpływ |
| treemap / sunburst / heatmap | mapa drzewa / wykres pierścieniowy hierarchiczny / mapa cieplna |
| watermark | znak wodny |

### ja (standard Japanese, です・ます; the reader is not named: no 「あなた」, drop the subject)

Voice

- Prose: です・ます, short sentences. Instructions: 「〜します」 or 「〜してください」. "You can" → 「〜できます」. "Your own X" → 「独自の X」 or 「自作の X」, "your app" → 「アプリ」.
- Table and prop descriptions, list fragments: 常体 or 体言止め, no final 「。」 (a 「。」 between two sentences is fine): 「メニューが開いているかどうか」「項目を無効にする」.
- Events: 「〜したときに発行」 ("Emitted when", "Fires when").
- Headings, buttons, labels: 体言止め or dictionary form, no 「。」, except slogans that have a period in English.

Typography

- A half-width space between Japanese and Latin letters, digits, code or a placeholder: 「MButton の slot」「{0} 件」「2 つ」. None next to full-width punctuation, nor at either edge of the message.
- Tags count as the text they hold: a space outside `<0>code</0>`, none around a tag that holds Japanese.
- Full-width 「、」「。」「（）」「？」; `:` stays half-width followed by a space, `/` half-width with spaces between Japanese words. A pair that is all code or names may keep ( ) as in English.
- Quotes: 「」 for prose and quoted Japanese; straight quotes stay around values and code (`'auto'`, mode="modal"). English labels a demo shows: 「Replay」.
- Em dashes become 「。」, 「、」, 「: 」 or （）. Ellipsis is `…`.
- Digits and units half-width: 12dp, 600px (no space before the unit); 「%」 half-width.
- Katakana keeps the long vowel: ユーザー, スライダー, サーバー, ヘッダー, コンテナ (no ー). Compounds have no space or 「・」: ナビゲーションレール, タイムピッカー.
- No plurals: "slots" → slot, "chips" → chip. Counters with `{0}`: 件 (records), 個 (things), ページ.
- The words that stay in English are in lower case Latin mid-sentence (slot, prop, token) and capitalized where they start a heading or a label (「Slot」「Chip とバッジ」). Combined with Japanese: デザイン token, デフォルト slot, 適応型 layout. The verb "lay out" is 「配置する」.

| English | Japanese |
| --- | --- |
| button / icon button / split button / button group | ボタン / アイコンボタン / 分割ボタン / ボタングループ |
| field / text field | フィールド / テキストフィールド |
| dialog / sheet / bottom sheet | ダイアログ / シート / ボトムシート |
| menu / dropdown | メニュー / ドロップダウン |
| navigation rail / drawer / app bar | ナビゲーションレール / ドロワー / アプリバー |
| filled / tonal / outlined / elevated / text (variants, in prose) | 塗りつぶし / トーナル / 枠線付き / エレベーション付き / テキスト |
| state layer / focus ring / touch target | ステートレイヤー / フォーカスリング / タッチターゲット |
| surface / container / outline (color roles, in prose) | サーフェス / コンテナ / アウトライン |
| border (a drawn line) / divider | 枠線 / 区切り線 |
| palette / color scheme / dark mode / seed color | パレット / カラースキーム / ダークモード / シードカラー |
| color role / tone / type scale / elevation | カラーロール / トーン / タイプスケール / エレベーション |
| spring / shape morph / motion | スプリング / シェイプモーフ / モーション |
| to morph / morphing / overshoot / easing | モーフする / モーフィング / 行き過ぎる / イージング |
| shape / corner | シェイプ / 角 |
| default / defaults to X | デフォルト / デフォルトは X |
| label / placeholder / supporting text / helper text | ラベル / プレースホルダー / 補助テキスト / ヘルパーテキスト |
| leading / trailing icon | 先頭のアイコン / 末尾のアイコン |
| demo / example app | デモ / サンプルアプリ |
| Exposed (methods on the template ref) | 公開メソッド |
| trigger (element) | トリガー |
| overlay | オーバーレイ |
| hover / press / focus / drag | ホバー / 押す（状態名は「押下」） / フォーカス / ドラッグ |
| children / parent | 子要素 / 親要素 |
| Fires when / Emitted when | 〜したときに発行 |
| Props / Slots / Events / Types / Methods (headings) | Props / Slots / イベント / 型 / メソッド |
| the prop / the slot, scrim, ripple, locale (gender) | prop / slot、scrim、ripple、locale (Latin, no gender) |
| default slot | デフォルト slot |
| override | 上書き（する） |
| custom | カスタム、独自の |
| required / disabled | 必須 / 無効 |
| container color | コンテナの色 |
| toolbar / top app bar | ツールバー / トップアプリバー |
| checkbox / date picker | チェックボックス / 日付ピッカー |
| time picker / color picker / date range picker | タイムピッカー / カラーピッカー / 期間ピッカー |
| select (the component) / to select, pick | セレクト / 選択する、選ぶ |
| library / add | ライブラリ / 追加 |
| locale preset | locale プリセット |
| Setup / Global defaults (page and section names) | セットアップ / グローバルデフォルト |
| deprecated / optional | 非推奨 / 任意（optional dependency: オプションの依存関係） |
| badge / card / tile / item | バッジ / カード / タイル / 項目 |
| slider / switch / rating / picker | スライダー / スイッチ / 評価 / ピッカー |
| preset / entry point | プリセット / エントリーポイント |
| pull to refresh / floor plan | プルして更新 / フロアプラン |
| indicator line / docked | インジケーターライン / ドッキング |
| hue / lightness | 色相 / 明度 |
| Get started / Getting Started | はじめる / はじめに |
| Inputs / Data Display / Overlays / Media / Flow (sections) | 入力 / データ表示 / オーバーレイ / メディア / フロー |
| Expressive (alone: a scheme, a badge) | Expressive |
| Standard (motion scheme) / Vibrant (a style) | 標準 / ビビッド |
| drag handle (lists, sheets) / resize handle, slider and scrollbar thumb | ドラッグハンドル / リサイズハンドル、つまみ |
| track (slider, scrollbar) / scrollbar | トラック / スクロールバー |
| long press / swipe / flick | 長押し / スワイプ / フリック |
| overflow menu / breadcrumbs | オーバーフローメニュー / パンくずリスト |
| edge / handle (flow, graph) | エッジ / ハンドル |
| tour / dashboard / timeline | ツアー / ダッシュボード / タイムライン |
| side sheet / pane / title bar | サイドシート / ペイン / タイトルバー |
| template ref / haptic feedback | テンプレート参照 / 触覚フィードバック |
| accent color / reduced motion | アクセントカラー / モーションの軽減 |
| chart / plot | グラフ（Gantt chart: ガントチャート） / プロット |
| toggle button | トグルボタン |
| handler, listener, canvas, splash, spinner, skeleton (the component) | ハンドラー、リスナー、キャンバス、スプラッシュ、スピナー、スケルトン |
| carousel / segmented button / tabs / tooltip | カルーセル / セグメントボタン / タブ / ツールチップ |
| directive / template / stylesheet | ディレクティブ / テンプレート / スタイルシート |
| dependency / peer dependency | 依存関係 / peer dependency |
| accessible name / screen reader | アクセシブルな名前 / スクリーンリーダー |
| locale string / the app's language | locale の文字列 / アプリの言語 |
| viewport / breakpoint / container | ビューポート / ブレークポイント / コンテナ |
| undo / redo | 元に戻す / やり直す |
| snap / pan / zoom | スナップ / パン / ズーム |
| virtualized | 仮想化（された） |
| playground | playground |
| sparkline / trend | スパークライン / トレンド |
| gauge, meter / heat map | ゲージ、メーター / ヒートマップ |
| aspect ratio / gap / alignment | 縦横比 / 間隔 / 配置 |
| determinate / indeterminate / wavy (progress) | 確定 / 不確定 / 波形 |
| progress indicator / loading indicator | プログレスインジケーター / ローディングインジケーター |
| clock dial / scroll wheels / keyboard input (time picker) | 時計の文字盤 / スクロールホイール / キーボード入力 |
| 24-hour, 12-hour format / headline (picker) | 24 時間表記、12 時間表記 / 見出し |
| app shell / modal shell | アプリの外枠 / モーダルの外枠 |
| server rendering, SSR (spelled out) / hydration (mismatch) | サーバーレンダリング、サーバーサイドレンダリング / ハイドレーション（の不一致） |
| cookie / first paint / first visit | Cookie / 最初の描画 / 初回訪問 |
| module (Nuxt) / auto-import / bundled | モジュール / 自動 import / bundle に含まれる |
| adaptive layout / supporting pane | 適応型 layout / 補助ペイン |
| container transform | コンテナトランスフォーム |
| spatial / effects spring | 空間スプリング / エフェクトスプリング |
| curve / duration / staggered | カーブ / デュレーション / 時間差 |
| confetti / burst | 紙吹雪 / はじける |
| Phone first (example apps) | スマートフォン優先 |
| example (one of the example apps) / kinds of app | サンプル / アプリの種類 |
| family (of components) | ファミリー |
| main entry point / from the /x entry point, no dependencies | メインのエントリーポイントに含まれ / エントリーポイントは /x で、依存関係はありません |
| powers v-model (events) | v-model を支える |
| Needs X 1.2.0 (options) | X 1.2.0 が必要 |
| swatch | （カラー）見本 |
| full screen / picture in picture | 全画面 / ピクチャーインピクチャー |
| marker, pin / popup / feature (map) / legend | マーカー、ピン / ポップアップ / 地物 / 凡例 |
| critical path / baseline / scheduling (Gantt) | クリティカルパス / ベースライン / スケジューリング |
| lane / waterfall / hex editor / keybindings (dev tools) | レーン / ウォーターフォール / 16 進エディター / キー割り当て |
| inventory / paper doll / quest / achievement (games) | インベントリ / 装備画面 / クエスト / 実績 |
| parametric / tracing / domain coloring (math) | 媒介変数（表示） / トレース / 定義域の着色 |
| flashcard / spaced repetition | フラッシュカード / 間隔反復 |
| Without the font swap (a Setup section) / Preview on page | フォントの切り替わりをなくす / ページでプレビュー |
| keyframe / clip / playhead | キーフレーム / クリップ / 再生ヘッド |
| region / trim (waveform) | 範囲 / トリミング |
| preamp / gain / band | プリアンプ / ゲイン / バンド |
| knob / detent / tick | ノブ / デテント / 目盛り |
| color stop / tone curve | カラーストップ / トーンカーブ |
| funnel stage / drop-off | ステージ / 離脱 |
| treemap / sunburst / heatmap | ツリーマップ / サンバースト / ヒートマップ |
| watermark | 透かし |

### zh (Simplified Chinese, mainland usage, addressing the reader as "你", never "您")

- Full-width punctuation in Chinese text: ，。：；！？（）、 and “” for quotes in prose. Keep ASCII punctuation inside code,
  API names and values (`{ x, y }`, `'auto'`). A colon after a Latin word in a Chinese sentence is still ：.
- One half-width space between Chinese and Latin letters, numbers or code (使用 Vue 3 构建), and around a tag or `{0}` that
  holds Latin text, code or a number (`{0} 个组件`, `使用 <0>useTheme()</0> 切换`). No space next to full-width
  punctuation, none around a tag that holds Chinese text.
- No space before a unit written so in English (16px, 24dp). Ranges: 1–5. The dash is ——, used sparingly; most English
  dashes and semicolons read better as ：，or 。
- No plurals; give `{0}` a measure word when it counts (个, 项, 种, 张). `{0}` that is a name needs none.
- Lists of nouns take 、 (not ，) with 和 before the last one. "e.g." is 例如 or 如; "etc./…" stays ….
- Table descriptions are fragments with no final 。 A sentence in prose keeps it.
- Drop 你的, 一个 and 被 when the sentence works without them; turn long 的 chains into two clauses.
- The words TRANSLATING.md keeps in English (slot, prop, composable, ripple, snackbar, toast, chip, FAB, scrim, layout,
  token, SSR, teleport, hook, bundle, playground…) stay in English and lower case inside a sentence, no plural s
  (这些 slot, 两个 prop). The verb "bundle" is 打包; the verb "lay out" is 排布.

| English | Chinese |
| --- | --- |
| button / icon button / split button / button group | 按钮 / 图标按钮 / 拆分按钮 / 按钮组 |
| field / text field | 输入框（the control）, 字段（a form's or object's data field）/ 文本框 |
| dialog / sheet / bottom sheet | 对话框 / 动作条 / 底部动作条 |
| menu / dropdown | 菜单 / 下拉菜单（MSelect 之类的下拉列表：下拉列表） |
| navigation rail / drawer / app bar | 侧边导航栏 / 抽屉式导航栏（alone: 抽屉）/ 应用栏 |
| navigation bar / bottom bar | 导航栏 / 底部栏 |
| filled / tonal / outlined / elevated / text (variants, in prose) | 填充 / 色调 / 轮廓 / 凸起 / 文本 |
| state layer / focus ring / touch target | 状态层 / 焦点环 / 触摸目标 |
| surface / container / outline (color roles, in prose) | 表面 / 容器 / 轮廓 |
| primary / secondary / tertiary / error / success / warning / info (color roles, in prose) | 主色 / 次色 / 第三色 / 错误 / 成功 / 警告 / 信息 |
| color role / swatch / tone / contrast | 颜色角色 / 色块 / 色调值（tone 30: 色调 30）/ 对比度 |
| palette / color scheme / dark mode / light mode / seed color | 调色板 / 配色方案 / 深色模式 / 浅色模式 / 种子色 |
| theme / theming | 主题 / 主题定制 |
| spring / shape morph / motion | 弹簧 / 形状变形 / 动效 |
| motion scheme / easing / overshoot, bounce | 动效方案 / 缓动 / 过冲、回弹 |
| default / defaults to X | 默认 / 默认为 X |
| label / placeholder / supporting text / helper text | 标签 / 占位文字 / 辅助文字 / 帮助文字 |
| leading / trailing icon | 前置图标 / 后置图标 |
| demo / example app | 演示 / 示例应用 |
| Exposed (methods on the template ref) | 暴露的成员（Exposed methods: 暴露的方法；verb: 暴露） |
| trigger (element) | 触发元素 |
| overlay | 浮层 |
| hover / press / focus / drag | 悬停 / 按下 / 聚焦（noun: 焦点）/ 拖动 |
| click / tap / double-click | 点击 / 轻触 / 双击 |
| children / parent | 子元素 / 父元素（of components: 子组件 / 父组件） |
| Fires when / Emitted when | 在…时触发（X changes: X 变化时触发） |
| Props / Slots / Events / Types / Methods (headings) | Props / Slots / 事件 / 类型 / 方法 |
| the prop / the slot, scrim, ripple, locale (gender) | 该 prop / 该 slot; scrim、ripple、locale 不译 |
| default slot | 默认 slot |
| override | 覆盖 |
| custom | 自定义 |
| required / disabled | 必填 / 禁用 |
| container color | 容器颜色 |
| toolbar / top app bar | 工具栏 / 顶部应用栏 |
| checkbox / date picker / time picker | 复选框 / 日期选择器 / 时间选择器 |
| library / add | 库 / 添加 |
| locale preset | 内置语言包 |
| the locale (as a set of strings) / the locale string / the app's language | locale / locale 中的文字 / 应用语言 |
| Setup / Global defaults (page and section names) | 配置 / 全局默认值 |
| deprecated / optional | 已弃用 / 可选 |
| badge / card / tile / item | 徽标 / 卡片 / 磁贴 / 项（a data item: 项目） |
| slider / switch / rating / picker | 滑块 / 开关 / 评分 / 选择器 |
| preset / entry point | 预设 / 入口 |
| pull to refresh / floor plan | 下拉刷新 / 平面图 |
| indicator line / docked | 指示线 / 停靠 |
| hue / saturation / lightness | 色相 / 饱和度 / 明度 |
| Get started / Getting Started | 开始使用 / 快速入门 |
| Inputs / Data Display / Overlays / Media / Flow (sections) | 输入 / 数据展示 / 浮层 / 媒体 / 流程图 |
| Buttons / Feedback / Navigation / Layout / Tables / Utility / Editors / Advanced (sections) | 按钮 / 反馈 / 导航 / Layout / 表格 / 实用工具 / 编辑器 / 高级 |
| Expressive (alone: a scheme, a badge) | Expressive（the scheme's and the badge's name）; the adjective, "expressive shapes": 富有表现力的形状 |
| Standard / Vibrant (schemes, looks) | 标准 / 鲜艳 |
| drag handle (lists, sheets) / resize handle, slider and scrollbar thumb | 拖动手柄 / 调整手柄；滑块手柄（slider）、滚动条滑块（scrollbar） |
| track (slider, scrollbar) / scrollbar | 轨道 / 滚动条 |
| long press / swipe / flick | 长按 / 滑动 / 轻扫 |
| pinch / pan / zoom | 双指缩放 / 平移 / 缩放（in: 放大, out: 缩小） |
| overflow menu / breadcrumbs | 溢出菜单 / 面包屑 |
| edge / handle (flow, graph) | 连线（graph theory: 边）/ 连接点 |
| tour / dashboard / timeline | 导览 / 仪表盘 / 时间线 |
| side sheet / pane / panel / title bar | 侧边面板 / 窗格 / 面板 / 标题栏 |
| template ref / haptic feedback | 模板引用 / 触感反馈 |
| accent color / reduced motion | 强调色 / 减弱动效 |
| chart / plot | 图表 / 函数图像 |
| toggle button / toggle (verb) | 切换按钮 / 切换 |
| handler, listener, canvas, splash, spinner, skeleton (the component) | 处理函数、监听器、画布（the HTML element: canvas）、启动画面、旋转加载指示器、骨架屏 |
| loading indicator / progress indicator | 加载指示器 / 进度指示器 |
| tooltip / popup / carousel / divider | 工具提示 / 弹出层（map: 弹窗）/ 轮播 / 分隔线 |
| validation / rule | 校验 / 规则 |
| directive / plugin / module | 指令 / 插件 / 模块 |
| server rendering / hydration / hydration mismatch | 服务端渲染 / 水合 / 水合不匹配 |
| viewport / breakpoint / compact window | 视口 / 断点 / 紧凑窗口 |
| right to left | 从右到左 |
| type scale / corner scale / elevation | 字阶 / 圆角阶梯 / 高度（shadow depth） |
| accessible name / screen reader | 无障碍名称 / 屏幕阅读器 |
| aria label | aria 标签 |
| peer dependency | 对等依赖 |
| state / shared state / visual style | 状态 / 共享状态 / 视觉样式 |
| virtualized | 虚拟滚动 |
| undo / redo / snap | 撤销 / 重做 / 吸附 |
| not an M3 spec component | 不属于 M3 规范的组件 |
| modal (adjective) / modal surface / inline (picker) | 模态 / 模态界面 / 内联 |
| clock dial / thermostat dial / scroll wheels | 时钟表盘（short: 表盘）/ 旋钮 / 滚轮 |
| hour and minute fields (inside a time picker) / 24-hour format | 小时框、分钟框（together: 时间框）/ 24 小时制 |
| OK / Cancel (the picker's buttons, in prose) | “确定” / “取消” |
| headline (of a dialog or picker) | 大标题 |
| "vibrant" time picker | 鲜艳的时间选择器 |
| spatial spring / effects spring / duration | 空间弹簧 / 效果弹簧 / 时长 |
| container transform / backdrop | 容器变换 / 背景遮罩 |
| recipes (code, design) / stories (social) | 实现范例 / 快拍 |
| first paint / first visit / inline (a script) | 首次绘制 / 首次访问 / 内联 |
| Without the font swap (SetupPage section, linked from NuxtPage) | 避免字体切换 |
| falls back to X / Needs X 1.2.0 / Emitted … — powers v-model | 回退到 X / 需要 X 1.2.0 / …时触发，用于支持 v-model |
| map feature / marker / popup / base layer / identify | 要素 / 标记 / 弹窗 / 底图图层 / 要素识别 |
| aspect ratio / gap / wrap / main axis / cross axis | 宽高比 / 间距 / 换行 / 主轴 / 交叉轴 |
| keyframe / clip / playhead | 关键帧 / 片段 / 播放头 |
| region / trim (waveform) | 区域 / 裁剪 |
| preamp / gain / band | 前置放大 / 增益 / 频段 |
| knob / detent / tick | 旋钮 / 定位点 / 刻度 |
| color stop / tone curve | 色标 / 色调曲线 |
| funnel stage / drop-off | 阶段 / 流失 |
| treemap / sunburst / heatmap | 矩形树图 / 旭日图 / 热力图 |
| watermark | 水印 |

### ko (standard South Korean, 합니다체: "사용합니다", "~할 수 있습니다", instructions with "~하세요")

- Never address the reader with 당신 or 여러분: drop the subject, or say 직접, 자신의, 내 ("your own" → "직접 만든", "자체"). "The user" is 사용자.
- Prose ends in 합니다체. Headings, buttons, labels and card or table descriptions are terse: end them in a noun or a noun form (~함, ~할 때, ~ 여부), with a final period only where the English has one. A one-line page or card description that is a full sentence in English may be a noun phrase in Korean.
- The words that stay in English in every language (slot, prop, composable, ripple, snackbar, toast, chip, FAB, scrim, layout, token, teleport, locale, hook, bundle, playground…) stay in Latin letters, lowercase inside a sentence, with no plural s ("slot 두 개"). Headings: Props, Slots.
- Particles go right after the word, with no space, also after Latin words, code and closing tags: `prop을`, `MButton은`, `<0>useTheme()</0>은`. Choose them by the Korean reading: slot 슬롯(을/이/은), prop 프롭(을), composable 컴포저블(을), ripple 리플(을), snackbar 스낵바(를), toast 토스트(를), chip 칩(을), FAB 팹(을), scrim 스크림(을), layout 레이아웃(을), token 토큰(을), locale 로케일(을), hook 훅(을), CSS 시에스에스(를), URL 유알엘(을).
- After `{0}` whose value is unknown use the double form: `{0}을(를)`, `{0}이(가)`, `{0}(으)로`. Better, word it so no particle is needed: "{0} 복사".
- Counts take a counter: "{0}개", "컴포넌트 {0}개". No plural (들) unless it is needed.
- A space between a Latin word or number and a Korean noun ("Material 3 컴포넌트", "Vue 앱"); none before units and counters (4dp, 3개).
- Half-width punctuation. Quotes as in the English (" ", ' ', “ ”). Avoid the em dash: use a comma, a colon or two sentences. Colons have no space before.
- Loanwords follow the standard spelling: 컴포넌트, 메서드, 콘텐츠, 애플리케이션, 레이블.

| English | Korean |
| --- | --- |
| button / icon button / split button / button group | 버튼 / 아이콘 버튼 / 분할 버튼 / 버튼 그룹 |
| field / text field | 필드 / 텍스트 필드 |
| dialog / sheet / bottom sheet | 대화상자 / 시트 / 하단 시트 |
| menu / dropdown | 메뉴 / 드롭다운 |
| navigation rail / drawer / app bar | 탐색 레일 / 드로어(탐색 드로어) / 앱 바 |
| filled / tonal / outlined / elevated / text (variants, in prose) | 채움 / 토널 / 윤곽선 / 돌출 / 텍스트 (채움 버튼, 윤곽선 필드) |
| state layer / focus ring / touch target | 상태 레이어 / 포커스 링 / 터치 영역 |
| surface / container / outline (color roles, in prose) | 표면 / 컨테이너 / 윤곽선 |
| palette / color scheme / dark mode / seed color | 팔레트 / 색 구성표(scheme alone: 구성표) / 다크 모드 / 시드 색상 |
| spring / shape morph / motion | 스프링 / 모양 모핑 / 모션 |
| default / defaults to X | 기본, 기본값 / 기본값은 X |
| label / placeholder / supporting text / helper text | 레이블 / 자리 표시자 / 보조 텍스트 / 도움말 텍스트 |
| leading / trailing icon | 앞쪽 아이콘 / 뒤쪽 아이콘 |
| demo / example app | 데모 / 예제 앱 |
| Exposed (methods on the template ref) | 노출 항목 (Exposed methods: 노출된 메서드) |
| trigger (element) | 트리거 |
| overlay | 오버레이 |
| hover / press / focus / drag | 호버 / 누르기 / 포커스 / 드래그 |
| children / parent | 자식 / 부모 |
| Fires when / Emitted when | ~할 때 발생 |
| Props / Slots / Events / Types / Methods (headings) | Props / Slots / 이벤트 / 타입 / 메서드 |
| the prop / the slot, scrim, ripple, locale (gender) | no gender; see the particles above |
| default slot | 기본 slot |
| override | 재정의 |
| custom | 커스텀; "your own" → 직접 만든, 자체 |
| required / disabled | 필수 / 비활성화(됨) |
| container color | 컨테이너 색상 |
| toolbar / top app bar | 툴바 / 상단 앱 바 |
| checkbox / date picker | 체크박스 / 날짜 선택기 |
| library / add | 라이브러리 / 추가 |
| locale preset | locale 프리셋 |
| Setup / Global defaults (page and section names) | 설정 / 전역 기본값 |
| deprecated / optional | 지원 중단됨 / 선택 사항 |
| badge / card / tile / item | 배지 / 카드 / 타일 / 항목 |
| slider / switch / rating / picker | 슬라이더 / 스위치 / 평점 / 선택기 |
| preset / entry point | 프리셋 / 진입점 |
| pull to refresh / floor plan | 당겨서 새로고침 / 평면도 |
| indicator line / docked | 표시선 / 도킹(된) |
| hue / lightness | 색조 / 명도 |
| Get started / Getting Started | 시작하기 / 시작하기 |
| Inputs / Data Display / Overlays / Media / Flow (sections) | 입력 / 데이터 표시 / 오버레이 / 미디어 / 플로우 |
| Expressive (alone: a scheme, a badge) | Expressive (keep it, also in "expressive shapes": Expressive 도형) |
| drag handle (lists, sheets) / resize handle, slider and scrollbar thumb | 드래그 핸들 / 크기 조절 핸들, 썸 |
| track (slider, scrollbar) / scrollbar | 트랙 / 스크롤바 |
| long press / swipe / flick | 길게 누르기 / 스와이프 / 플릭 |
| overflow menu / breadcrumbs | 더보기 메뉴 / 브레드크럼 |
| edge / handle (flow, graph) | 엣지 / 핸들 |
| tour / dashboard / timeline | 둘러보기 / 대시보드 / 타임라인 |
| side sheet / pane / title bar | 측면 시트 / 패널 (window is 창) / 제목 표시줄 |
| template ref / haptic feedback | 템플릿 ref / 햅틱 피드백 |
| accent color / reduced motion | 강조 색상 / 동작 줄이기 |
| chart / plot | 차트 / 그래프 |
| toggle button | 토글 버튼 |
| handler, listener, canvas, splash, spinner, skeleton (the component) | 핸들러, 리스너, 캔버스, 스플래시, 스피너, 스켈레톤 |
| shape (a component's form, the Shape page) / shapes (the 35 figures) | 모양 / 도형 |
| corner / edge (of a box) | 모서리 / 가장자리 |
| elevation / contrast / typography / type scale / spacing | 고도 / 대비 / 타이포그래피 / 타입 스케일 / 간격 |
| color role / swatch / tone | 색상 역할 / 색상 견본 / 톤 |
| variant (of a component) / look | 변형 / 스타일 |
| motion scheme / easing / stiffness / damping | 모션 구성표 / 이징 / 강성 / 감쇠 |
| container transform / parallax | 컨테이너 변환 / 패럴랙스 |
| ported from Compose | Compose에서 포팅한 |
| breakpoint / window size class / viewport | 브레이크포인트 / 창 크기 클래스 / 뷰포트 |
| navigation bar / menu bar / bottom app bar | 탐색 바 / 메뉴 표시줄 / 하단 앱 바 |
| popup / tooltip / panel | 팝업 / 툴팁 / 패널 |
| command palette / keyboard shortcut | 명령 팔레트 / 키보드 단축키 |
| validation / rule | 유효성 검사 / 규칙 |
| server rendering / hydration / first paint | 서버 렌더링 / 하이드레이션 / 첫 페인트 |
| built-in / app-wide / at runtime | 기본 제공 / 앱 전체 / 런타임에 |
| built-in text, strings | 기본 제공 텍스트, 문자열 |
| screen reader / accessible name / aria label | 스크린 리더 / 접근성 이름 / aria 레이블 |
| clock dial / scroll wheel | 시계 다이얼 / 스크롤 휠 |
| undo / redo | 실행 취소 / 다시 실행 |
| expand / collapse | 펼치기 / 접기 |
| snap / clamp / overshoot | 스냅 / 제한 / 목표를 지나침 |
| indeterminate / determinate | 진행률 미확정 / 진행률 확정 (checkbox: 부분 선택) |
| virtualized | 가상화된 |
| peer dependency | 피어 의존성 |
| entry (of a list, a log) / key (of an object) | 항목 / 키 |
| AI tokens (LLM usage) | 토큰 (as the built-in text; design tokens stay token) |
| font swap / Without the font swap (Setup section) | 글꼴 교체 / 글꼴 교체 없이 |
| padding / gap | 안쪽 여백 / 간격 |
| aspect ratio / border radius | 가로세로 비율 / 모서리 반경 |
| indicator / progress indicator / loading indicator | 표시기 / 진행률 표시기 / 로딩 표시기 (tabs: 표시선) |
| wavy / pill, pill-shaped | 물결 모양 / 알약 모양 |
| alert / notification | 알림 / 알림 |
| action, actions (buttons of a component) | 작업, 작업 버튼 |
| divider / footer / app shell, app frame | 구분선 / 푸터 / 앱의 틀 |
| supporting pane / list and detail / adaptive | 보조 패널 / 목록과 상세 / 적응형 |
| inspector (panel) | 인스펙터 |
| zone / decor / status (floor plan) | 구역 / 장식 / 상태 |
| pan / zoom | 화면 이동 / 확대/축소 |
| critical path / baseline / scheduling / resource timeline (Gantt) | 주 경로 / 기준선 / 일정 계산 / 리소스 타임라인 |
| cooldown / quest / achievement / unlocked / leaderboard | 재사용 대기시간 / 퀘스트 / 업적 / 달성 / 순위표 |
| equipment, paper doll / inventory / skill tree, talent tree | 장비, 장비 인형 / 인벤토리 / 스킬 트리, 특성 트리 |
| odds / payout / bet | 확률 / 배당 / 베팅 |
| plural forms / fallback (value) | 복수형 / 대체값 (falls back to X: 기본값은 X, 없으면 Y) |
| to import, auto-import / module (Nuxt) / stylesheet | 가져오기, 자동으로 가져오기 / 모듈 / 스타일시트 |
| cookie / first visit / hydration mismatch | 쿠키 / 첫 방문 / 하이드레이션 불일치 |
| duration / staggered / enter, leave | 지속 시간 / 순차 / 등장, 퇴장 |
| Standard, Expressive (motion schemes); spatial, effects (springs) | keep: Standard 구성표, spatial 스프링 |
| vibrant (time picker) / bouncy | 생동감 있는 / 통통 튀는 |
| OK / Cancel; AM/PM; hour, minute (built-in text) | 확인 / 취소; 오전/오후; 시, 분 (field labels: "시간", "분") |
| landscape / screen orientation | 가로 방향 / 화면 방향 |
| formula, expression (math) / plot, graph / matrix / typeset | 수식 / 그래프 / 행렬 / 조판(하다) |
| feature (map) / place search / popup | 지형지물 / 장소 검색 / 팝업 |
| Needs X 1.2.0 | X 1.2.0이 필요합니다 |
| powers v-model (event descriptions) | v-model에 사용 |
| keyframe / clip / playhead | 키프레임 / 클립 / 재생 헤드 |
| region / trim (waveform) | 구간 / 자르기 |
| preamp / gain / band | 프리앰프 / 게인 / 대역 |
| knob / detent / tick | 노브 / 디텐트 / 눈금 |
| color stop / tone curve | 색상 정지점 / 톤 곡선 |
| funnel stage / drop-off | 단계 / 이탈 |
| treemap / sunburst / heatmap | 트리맵 / 선버스트 / 히트맵 |
| watermark | 워터마크 |

### ar (Modern Standard Arabic, addressing the reader in the masculine singular: "استخدم", "يمكنك")

Typography and grammar:

- Arabic punctuation: `،` `؛` `؟`. Digits stay Western (`12dp`, `50%`). Quotes in prose are `«…»`; straight quotes that
  belong to a value (`'auto'`, `"filled"`) stay as they are. Keep `·`, `→`, `—` as in the source.
- Tanwin goes before the alef: `تلقائيًا`. Write the shadda where it helps (`مكوّن`, `معطّل`); no other diacritics unless
  a word is ambiguous (`يُعرض`).
- An English word takes the article and one-letter prepositions through a tatweel and a space: `الـ slot`, `بـ MDialog`,
  `لـ Vue`, `كـ <0>…</0>`. A preposition right before a tag works the same way.
- No direction marks (U+200E, U+200F) anywhere, not even before a sentence that starts with a Latin name.
- Gender of the words kept in English: prop, composable, bundle, chip are feminine (`الـ prop التي`, and so is a sentence
  that starts with a prop name: `modal تعتّم الشاشة`); slot, scrim, ripple, token, snackbar, toast, FAB, layout, locale,
  hook, handler, playground and every component name are masculine. Plurals in English (`الـ props`, `الـ slots`)
  agree like any non-human plural: feminine singular.
- `{0}` before a counted noun: the noun's form depends on the number, so prefer a wording that avoids it
  (`عدد الصفحات: {0}`), unless the number is always above 10 (`{0} مكوّنًا`).
- Buttons and menu actions are verbal nouns, as in the library's locale (`نسخ`, `حفظ`, `إغلاق`); instructions and calls
  to action are imperatives (`اختر لونًا`). Headings are nouns or short phrases, with no final period.
- Table descriptions are fragments with no final period: start with a noun, a verbal noun (`تعطيل الحقل`) or a verb in the
  third person (`يعطّل الحقل`).

| English | Arabic |
| --- | --- |
| button / icon button / split button / button group | زر / زر أيقونة / زر مقسّم / مجموعة أزرار |
| field / text field | حقل / حقل نص |
| dialog / sheet / bottom sheet | مربع حوار / لوحة / لوحة سفلية |
| menu / dropdown | قائمة / قائمة منسدلة |
| navigation rail / drawer / app bar | شريط التنقل الجانبي / درج التنقل / شريط التطبيق |
| navigation bar | شريط التنقل |
| filled / tonal / outlined / elevated / text (variants, in prose) | مملوء / نغمي / بإطار / مرتفع / نصي |
| state layer / focus ring / touch target | طبقة الحالة / حلقة التركيز / مساحة اللمس |
| surface / container / outline (color roles, in prose) | سطح / حاوية / حد خارجي |
| palette / color scheme / dark mode / seed color | لوحة ألوان / نظام ألوان / الوضع الداكن / اللون المصدر |
| spring / shape morph / motion | نابض (نوابض) / تحوّل الشكل / الحركة |
| default / defaults to X | افتراضي / القيمة الافتراضية X، افتراضيًا X |
| label / placeholder / supporting text / helper text | تسمية / نص توضيحي / النص الداعم / نص المساعدة |
| leading / trailing icon | أيقونة البداية / أيقونة النهاية |
| demo / example app | عرض تجريبي / تطبيق مثال (تطبيقات الأمثلة) |
| Exposed (methods on the template ref) | المكشوف (الدوال المكشوفة) |
| trigger (element) | العنصر المشغِّل، المشغِّل |
| overlay | طبقة متراكبة |
| hover / press / focus / drag | تمرير المؤشر / الضغط / التركيز / السحب |
| children / parent | العناصر الفرعية / العنصر الأصل |
| Fires when / Emitted when | يُطلَق عند، يُطلَق عندما |
| Props / Slots / Events / Types / Methods (headings) | Props / Slots / الأحداث / الأنواع / الدوال |
| the prop / the slot, scrim, ripple, locale (gender) | الـ prop (مؤنث) / الـ slot والـ scrim والـ ripple والـ locale (مذكر) |
| default slot | الـ slot الافتراضي |
| override | يتجاوز، يحلّ محلّ |
| custom | مخصّص |
| required / disabled | مطلوب / معطّل |
| container color | لون الحاوية |
| toolbar / top app bar | شريط الأدوات / شريط التطبيق العلوي |
| checkbox / date picker | خانة اختيار / منتقي التاريخ |
| library / add | مكتبة / إضافة |
| locale preset | locale جاهز |
| Setup / Global defaults (page and section names) | الإعداد / القيم الافتراضية العامة |
| deprecated / optional | مهمل / اختياري |
| badge / card / tile / item | شارة / بطاقة / مربع / عنصر |
| slider / switch / rating / picker | شريط منزلق / مفتاح تبديل / تقييم / منتقٍ (المنتقي) |
| preset / entry point | إعداد جاهز / نقطة دخول |
| pull to refresh / floor plan | السحب للتحديث / مخطط الطابق |
| indicator line / docked | خط المؤشر / مثبّت |
| hue / lightness | درجة اللون / الإضاءة |
| saturation / brightness / opacity | التشبّع / السطوع / العتامة |
| Get started / Getting Started | ابدأ الآن / بدء الاستخدام |
| Inputs / Data Display / Overlays / Media / Flow (sections) | المدخلات / عرض البيانات / الطبقات المتراكبة / الوسائط / المخططات الانسيابية |
| Expressive (alone: a scheme, a badge) | تعبيري |
| drag handle (lists, sheets) / resize handle, slider and scrollbar thumb | مقبض السحب / مقبض |
| track (slider, scrollbar) / scrollbar | المسار / شريط التمرير |
| scroll | التمرير |
| long press / swipe / flick | الضغط المطوّل / التمرير السريع / الدفعة السريعة بالإصبع |
| overflow menu / breadcrumbs | قائمة الخيارات الإضافية / مسار التنقل |
| edge / handle (flow, graph) | اتصال / نقطة اتصال |
| tour / dashboard / timeline | جولة / لوحة معلومات / مخطط زمني |
| side sheet / pane / title bar | لوحة جانبية / جزء (أجزاء) / شريط العنوان |
| template ref / haptic feedback | مرجع القالب (template ref) / الاستجابة اللمسية |
| accent color / reduced motion | لون التمييز / تقليل الحركة |
| chart / plot | مخطط بياني / رسم بياني |
| toggle button | زر تبديل |
| handler, listener, canvas, splash, spinner, skeleton (the component) | كما في الإنجليزية |
| component / package / version, release | مكوّن / حزمة / إصدار |
| source (code) / code | الشيفرة المصدرية / شيفرة |
| theme / color role / type scale | السمة / دور اللون (أدوار الألوان) / مقياس الخطوط |
| corner / shape / elevation | زاوية / شكل / الارتفاع |
| class / utility class | صنف / صنف مساعد |
| variant (styles of a component) | نمط (أنماط) |
| size tier | فئة حجم |
| stiffness / damping / overshoot | الصلابة / التخميد / يتجاوز ثم يرتد |
| M3 spec / guidelines | مواصفة M3 / إرشادات |
| ported from | منقول عن |
| accessible / accessible name | يراعي إمكانية الوصول / الاسم لقارئات الشاشة |
| validation / rules | التحقق / القواعد |
| popup / tooltip / icon | نافذة منبثقة / تلميح / أيقونة |
| keyboard / shortcut | لوحة المفاتيح / اختصار |
| snippet | مقتطف |
| browser / device / screen reader | المتصفح / الجهاز / قارئ الشاشة |
| peer dependency / dependencies | اعتمادية نظيرة / اعتماديات |
| carousel | عرض دوّار |
| virtualized | افتراضي (virtualized) عند أول ذكر، أو «لا يعرض إلا الظاهر» |
| undo / redo | تراجع / إعادة |
| clock dial / scroll wheels (time picker) | قرص الساعة / عجلات التمرير |
| time picker / color picker | منتقي الوقت / منتقي الألوان |
| 12h / 24h format | نظام 12 ساعة / نظام 24 ساعة |
| dockable, dock (workspace panels) | قابل للإرساء / الإرساء |
| tab / panel | علامة تبويب / لوحة |
| commit, pull request, diff, README, commit graph | commit / pull request / diff / README / مخطط الـ commits |
| hydration / hydration mismatch / flash (of the default theme) | hydration (مذكر) / عدم تطابق في الـ hydration / وميض |
| server-side rendering / render on the server | العرض على الخادم / يُعرض على الخادم |
| auto-import | استيراد تلقائي |
| cookies | ملفات تعريف الارتباط (cookies) عند أول ذكر، ثم cookies (مؤنث) |
| easing / curve / duration | easing (تسارع الحركة وتباطؤها) / منحنى / المدة |
| motion scheme (Standard / Expressive) | نظام الحركة (القياسي / التعبيري) |
| stagger, staggered entrance | تتابع، دخول متتابع |
| container transform | تحوّل الحاوية |
| breakpoint / viewport | نقطة التوقف / منطقة العرض |
| gap / main axis / cross axis | المسافة / المحور الرئيسي / المحور المتعامد |
| aspect ratio / spacing | نسبة الأبعاد / التباعد |
| plural forms / override (noun) | صيغ الجمع / التجاوز |
| fallback / falls back to X | قيمة احتياطية / وإلا فـ X |
| drag to reorder / snap / pan and zoom | السحب لإعادة الترتيب / الالتصاق، الاستقرار / التحريك والتكبير |
| node / lasso / layer | عقدة (عُقد) / تحديد حرّ (lasso) / طبقة |
| critical path / baseline / milestone (Gantt) | المسار الحرج / الخطة المرجعية / مَعلم |
| cooldown / XP / inventory / skill tree | مدة الانتظار / نقاط الخبرة (XP) / المخزون / شجرة المهارات |
| marker / popup / feature (map) | علامة / نافذة منبثقة / معلم (معالم) |
| playlist / picture in picture | قائمة تشغيل / صورة داخل صورة |
| phone first | مصمّم للهاتف أولًا |
| window size class, first paint | فئة حجم النافذة / الرسم الأول |
| vibrant (time picker, scheme) | نابض بالحياة |
| module (Nuxt) / plugin | وحدة / إضافة |
| flashcard / spaced repetition | بطاقة تعليمية / التكرار المتباعد |
| modal (adjective) / inline | نافذي / ضمن الصفحة، ضمن السطر |
| tone, tonal palette, swatch | درجة / لوحة الدرجات النغمية / عينة لون |
| Without the font swap (Setup page heading, quoted on the Nuxt page) | دون تبدّل الخط |
| keyframe / clip / playhead | إطار رئيسي / مقطع / مؤشر التشغيل |
| region / trim (waveform) | مقطع / الاقتصاص |
| preamp / gain / band | مضخم أولي / كسب / نطاق |
| knob / detent / tick | مقبض دوّار / نقطة تثبيت / علامة تدريج |
| color stop / tone curve | نقطة لون / منحنى الدرجات اللونية |
| funnel stage / drop-off | مرحلة / الفقد |
| treemap / sunburst / heatmap | خريطة شجرية / مخطط شعاعي / خريطة حرارية |
| watermark | علامة مائية |
