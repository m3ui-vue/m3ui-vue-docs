<script setup lang="ts">
import { ref } from 'vue'
import { MCard } from '@m3ui-vue/m3ui-vue'
import { MCodeEditor } from '@m3ui-vue/m3ui-vue/code-editor'
import ComponentDemo from '@/components/ComponentDemo.vue'
import EditorVariantPicker from '@/components/demos/EditorVariantPicker.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const sampleCode = ref(`function greet(name: string) {\n  return \`Hello, \${name}!\`\n}`)
const emptyCode = ref('')

const cCode = ref(`#include <stdio.h>\n\nint main(void) {\n  printf("Hello, %s!\\n", "world");\n  return 0;\n}`)
const cppCode = ref(`#include <iostream>\n#include <string>\n\nstd::string greet(const std::string& name) {\n  return "Hello, " + name + "!";\n}\n\nint main() {\n  std::cout << greet("world") << std::endl;\n}`)
const rustCode = ref(`fn greet(name: &str) -> String {\n    format!("Hello, {name}!")\n}\n\nfn main() {\n    println!("{}", greet("world"));\n}`)
const asmCode = ref(`.global _start\n\n.section .text\n_start:\n    mov     $1, %rax\n    mov     $1, %rdi\n    lea     msg(%rip), %rsi\n    mov     $14, %rdx\n    syscall\n\n    mov     $60, %rax\n    xor     %rdi, %rdi\n    syscall\n\n.section .data\nmsg:\n    .ascii "Hello, world!\\n"`)

const codeEditorProps: PropDef[] = [
  { name: 'modelValue', type: 'string', description: 'Editor content (v-model)' },
  { name: 'language', type: "'javascript' | 'typescript' | 'json' | 'html' | 'css' | 'python' | 'vue' | 'c' | 'cpp' | 'rust' | 'asm' | 'plain'", default: "'javascript'", description: 'Syntax language' },
  { name: 'readonly', type: 'boolean', default: 'false', description: 'Read-only mode. No line is marked as the active one, and the expressive cursor pill is hidden unless cursorPosition is set' },
  { name: 'lineNumbers', type: 'boolean', default: 'true', description: 'Show line numbers' },
  { name: 'theme', type: "'light' | 'dark'", default: "'light'", description: 'Color theme' },
  { name: 'minHeight', type: 'string', default: "'200px'", description: 'Minimum editor height' },
  { name: 'maxHeight', type: 'string', default: "'600px'", description: 'Maximum editor height' },
  { name: 'placeholder', type: 'string', description: 'Placeholder text shown via CodeMirror when the editor is empty' },
  { name: 'wrap', type: 'boolean', default: 'true', description: 'Word wrap' },
  { name: 'error', type: 'boolean | string', description: 'Error state. A string is also the message' },
  { name: 'errorLabel', type: 'string', description: 'Error message shown when error is true' },
  { name: 'required', type: 'boolean', default: 'false', description: 'Inside an MForm or with rules, the code cannot be blank' },
  { name: 'rules', type: 'ValidationRule | ValidationRule[]', description: "Validation rules: functions (value, ctx) => true | 'message' (may be async) or a Standard Schema. See MForm" },
  { name: 'validateOn', type: "'blur' | 'input' | 'submit'", default: "'blur'", description: 'When the rules are checked and shown' },
  { name: 'validateDebounce', type: 'number', description: "Wait this long (ms) after the value stops changing before re-checking: one request for an async rule, not one per key. Defaults to its MForm's" },
  { name: 'name', type: 'string', description: 'The key of this field in its MForm' },
  { name: 'variant', type: "'standard' | 'expressive' | 'expressive-contained'", default: "'standard'", description: "The look: 'standard' is the outlined editor; 'expressive' a tonal tile with extra-large corners, a language pill, a live cursor-position pill, a tonal copy button that morphs, a line-number pill and a rounded active line; 'expressive-contained' puts the code in a surface tile inside a tonal frame. Not an M3 spec look (M3 has no editor component): built from the M3 Expressive vocabulary the tables and the calendar use. createM3UI({ expressive: true }) makes it the default." },
  { name: 'cursorPosition', type: 'boolean', default: '!readonly', description: 'Expressive variants: show the cursor-position pill (Ln 1, Col 1) in the header. Shown by default when the code can be edited, hidden when readonly.' },
]

// The Expressive demo
const xCode = ref(['function greet(name: string) {', "  const message = 'Hello, ' + name + '!'", '  console.log(message)', '  return message', '}', '', "greet('Material')"].join('\n'))

const codeEditorEvents: EventDef[] = [
  { name: 'blur', payload: '—', description: 'Focus left it (wire a validation library\'s touch here)' },
  { name: 'update:modelValue', payload: 'string', description: 'Emitted on every document change — powers v-model' },
]

const codeEditorSlots: SlotDef[] = [
  { name: 'actions', description: 'Extra controls rendered in the header bar, before the built-in copy button' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MCodeEditor</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A syntax-highlighted code editor built on CodeMirror 6, with a header bar, line numbers, and a copy button.
      </p>
    </PageHeader>

    <MCard variant="outlined" class="mb-6 p-4">
      <div class="flex items-start gap-3">
        <span class="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-tertiary-container text-on-tertiary-container text-label-small font-medium">!</span>
        <div>
          <p class="text-body-medium font-medium">Peer dependencies required</p>
          <p class="mt-1 text-body-medium text-on-surface-variant">
            MCodeEditor requires CodeMirror as a peer dependency. Install it with:
            <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">pnpm add codemirror @codemirror/view @codemirror/state @codemirror/commands @codemirror/language @codemirror/lang-javascript @codemirror/lang-json @codemirror/lang-html @codemirror/lang-css @codemirror/lang-python @codemirror/lang-vue @codemirror/lang-cpp @codemirror/lang-rust @codemirror/legacy-modes @codemirror/theme-one-dark</code>
          </p>
        </div>
      </div>
    </MCard>

    <ComponentDemo
      title="Basic Editor"
      description="Editable code editor with syntax highlighting and line numbers."
      :code="`<div class=&quot;w-full&quot;>
  <MCodeEditor v-model=&quot;sampleCode&quot; language=&quot;typescript&quot; min-height=&quot;100px&quot; max-height=&quot;300px&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MCodeEditor } from '@m3ui-vue/m3ui-vue/code-editor'

const sampleCode = ref(\`function greet(name: string) {\\n  return \\\`Hello, \\\${name}!\\\`\\n}\`)`"
    >
      <div class="w-full">
        <MCodeEditor v-model="sampleCode" language="typescript" min-height="100px" max-height="300px" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Read-only"
      description="Display code in read-only mode, useful for documentation snippets."
      :code="`<div class=&quot;w-full&quot;>
  <MCodeEditor
    :model-value=&quot;sampleCode&quot;
    language=&quot;typescript&quot;
    :readonly=&quot;true&quot;
    :line-numbers=&quot;false&quot;
    min-height=&quot;80px&quot;
    max-height=&quot;200px&quot;
  />
</div>`"
      :script="`import { ref } from 'vue'
import { MCodeEditor } from '@m3ui-vue/m3ui-vue/code-editor'

const sampleCode = ref(\`function greet(name: string) {\\n  return \\\`Hello, \\\${name}!\\\`\\n}\`)`"
    >
      <div class="w-full">
        <MCodeEditor
          :model-value="sampleCode"
          language="typescript"
          :readonly="true"
          :line-numbers="false"
          min-height="80px"
          max-height="200px"
        />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Dark Theme"
      description="The theme prop switches the CodeMirror color scheme independently of the app's own light/dark mode."
      :code="`<div class=&quot;w-full&quot;>
  <MCodeEditor :model-value=&quot;sampleCode&quot; language=&quot;typescript&quot; theme=&quot;dark&quot; :readonly=&quot;true&quot; min-height=&quot;100px&quot; max-height=&quot;220px&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MCodeEditor } from '@m3ui-vue/m3ui-vue/code-editor'

const sampleCode = ref(\`function greet(name: string) {\\n  return \\\`Hello, \\\${name}!\\\`\\n}\`)`"
    >
      <div class="w-full">
        <MCodeEditor :model-value="sampleCode" language="typescript" theme="dark" :readonly="true" min-height="100px" max-height="220px" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Placeholder"
      description="Shown by CodeMirror whenever the document is empty."
      :code="`<div class=&quot;w-full&quot;>
  <MCodeEditor v-model=&quot;emptyCode&quot; language=&quot;javascript&quot; placeholder=&quot;// Write some code...&quot; min-height=&quot;100px&quot; max-height=&quot;200px&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MCodeEditor } from '@m3ui-vue/m3ui-vue/code-editor'

const emptyCode = ref('')`"
    >
      <div class="w-full">
        <MCodeEditor v-model="emptyCode" language="javascript" placeholder="// Write some code..." min-height="100px" max-height="200px" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="More Languages"
      description="C and C++ use the official @codemirror/lang-cpp parser (the same grammar handles both — there's no separate C-only package). Rust uses @codemirror/lang-rust. Assembly (GNU/AT&T syntax) has no dedicated CodeMirror 6 package, so it's ported from CodeMirror 5 via @codemirror/legacy-modes — highlighting is more basic than the others, but still distinguishes registers, directives, and comments."
      :code="`<div class=&quot;grid w-full gap-4 md:grid-cols-2&quot;>
  <MCodeEditor v-model=&quot;cCode&quot; language=&quot;c&quot; min-height=&quot;140px&quot; max-height=&quot;200px&quot; />
  <MCodeEditor v-model=&quot;cppCode&quot; language=&quot;cpp&quot; min-height=&quot;140px&quot; max-height=&quot;200px&quot; />
  <MCodeEditor v-model=&quot;rustCode&quot; language=&quot;rust&quot; min-height=&quot;140px&quot; max-height=&quot;200px&quot; />
  <MCodeEditor v-model=&quot;asmCode&quot; language=&quot;asm&quot; min-height=&quot;140px&quot; max-height=&quot;200px&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MCodeEditor } from '@m3ui-vue/m3ui-vue/code-editor'

const cCode = ref(\`#include <stdio.h>\\n\\nint main(void) {\\n  printf(&quot;Hello, %s!\\\\n&quot;, &quot;world&quot;);\\n  return 0;\\n}\`)
const cppCode = ref(\`#include <iostream>\\n#include <string>\\n\\nstd::string greet(const std::string& name) {\\n  return &quot;Hello, &quot; + name + &quot;!&quot;;\\n}\\n\\nint main() {\\n  std::cout << greet(&quot;world&quot;) << std::endl;\\n}\`)
const rustCode = ref(\`fn greet(name: &str) -> String {\\n    format!(&quot;Hello, {name}!&quot;)\\n}\\n\\nfn main() {\\n    println!(&quot;{}&quot;, greet(&quot;world&quot;));\\n}\`)
const asmCode = ref(\`.global _start\\n\\n.section .text\\n_start:\\n    mov     $1, %rax\\n    mov     $1, %rdi\\n    lea     msg(%rip), %rsi\\n    mov     $14, %rdx\\n    syscall\\n\\n    mov     $60, %rax\\n    xor     %rdi, %rdi\\n    syscall\\n\\n.section .data\\nmsg:\\n    .ascii &quot;Hello, world!\\\\n&quot;\`)`"
    >
      <div class="grid w-full gap-4 md:grid-cols-2">
        <MCodeEditor v-model="cCode" language="c" min-height="140px" max-height="200px" />
        <MCodeEditor v-model="cppCode" language="cpp" min-height="140px" max-height="200px" />
        <MCodeEditor v-model="rustCode" language="rust" min-height="140px" max-height="200px" />
        <MCodeEditor v-model="asmCode" language="asm" min-height="140px" max-height="200px" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Expressive"
      description="variant=&quot;expressive&quot; turns the editor into a tonal tile: language and cursor pills in the header, the active line number as a pill, a rounded tonal active line and tertiary selections. variant=&quot;expressive-contained&quot; puts the code in a surface tile inside a tonal frame. Click into the code and move the cursor. Not an M3 spec look (M3 has no editor component): built from the M3 Expressive vocabulary the tables and the calendar use. createM3UI({ expressive: true }) makes it the default."
      :code="`<MCodeEditor v-model=&quot;code&quot; language=&quot;typescript&quot; variant=&quot;expressive&quot; min-height=&quot;180px&quot; />`"
    >
      <EditorVariantPicker v-slot="{ variant }">
        <MCodeEditor v-model="xCode" language="typescript" :variant="variant" min-height="180px" />
      </EditorVariantPicker>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="codeEditorProps" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="codeEditorEvents" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="codeEditorSlots" />

    <ComponentPager current="MCodeEditor" />
  </div>
</template>
