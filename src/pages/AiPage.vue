<script setup lang="ts">
import { MIcon } from '@m3ui-vue/m3ui-vue'
import PageHeader from '@/components/PageHeader.vue'
import GuideSection from '@/components/guide/GuideSection.vue'
import GuideStep from '@/components/guide/GuideStep.vue'
import GuideCallout from '@/components/guide/GuideCallout.vue'
import GuideCode from '@/components/guide/GuideCode.vue'
import GuideCommand from '@/components/guide/GuideCommand.vue'
import GuideBento from '@/components/guide/GuideBento.vue'
import GuideTile from '@/components/guide/GuideTile.vue'

const agentsCode = `UI components come from @m3ui-vue/m3ui-vue. Before using one, read its API in
node_modules/@m3ui-vue/m3ui-vue/dist/API.md (or https://m3ui.dev/llms.txt).`

const mcpInstallCode = `# nothing to clone or build: npx fetches the published package
# (run by hand it waits on stdin, which means it works: stop it with Ctrl+C)
npx -y m3ui-mcp`

// Two separate blocks, so each copy button copies one command
const mcpClaudeUserCode = `# every project on this machine (user scope)
claude mcp add --scope user m3ui -- npx -y m3ui-mcp`

const mcpClaudeProjectCode = `# or a single project: run it from that project's root folder
claude mcp add m3ui -- npx -y m3ui-mcp`

const mcpJsonCode = `{
  "mcpServers": {
    "m3ui": {
      "command": "npx",
      "args": ["-y", "m3ui-mcp"]
    }
  }
}`
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">AI agents</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        Help your coding agent look up the real API instead of guessing component names, props and slots.
      </p>
    </PageHeader>

    <!-- API docs for LLMs -->
    <div class="flex flex-col gap-6">
      <GuideSection title="API docs made for LLMs" overline="Built in" shape="Cookie9Sided" tone="primary">
        <p>
          The whole API (every component's props, events, slots and types, generated from the source) is available in
          formats made for LLMs, so an agent can look up exactly what it needs:
        </p>
      </GuideSection>

      <GuideBento :cols="3">
        <GuideTile tone="primary" icon="inventory_2" shape="Cookie9Sided" overline="Ships with the package" title="dist/API.md" class="@2xl:col-span-2 @4xl:col-span-1">
          <p>
            <code>node_modules/@m3ui-vue/m3ui-vue/dist/API.md</code>:
            ships with the package, always matching the version you installed, and works offline.
          </p>
        </GuideTile>
        <GuideTile tone="secondary" icon="format_list_bulleted" shape="Clover4Leaf" overline="An index" title="llms.txt">
          <p>
            <a href="/llms.txt">m3ui.dev/llms.txt</a>: an index with setup and a link per component.
            Every component page also exists as Markdown: add <code>.md</code>
            to its address (e.g. <a href="/components/buttons/mbutton.md">/components/buttons/mbutton.md</a>).
          </p>
        </GuideTile>
        <GuideTile tone="tertiary" icon="description" shape="Sunny" overline="One file" title="llms-full.txt">
          <p>
            <a href="/llms-full.txt">m3ui.dev/llms-full.txt</a>: everything in one file.
          </p>
        </GuideTile>
      </GuideBento>

      <p class="guide-prose">
        To point your agent at it, add a line to your project's <code>CLAUDE.md</code>
        or <code>AGENTS.md</code>:
      </p>
      <GuideCode label="CLAUDE.md / AGENTS.md" icon="smart_toy" :code="agentsCode" language="plain" />
    </div>

    <!-- MCP server -->
    <div class="mt-20 flex flex-col gap-6">
      <GuideSection title="MCP server (community)" overline="m3ui-mcp" shape="Clover8Leaf" tone="tertiary">
        <p>
          <a href="https://github.com/smerechuk/m3ui-mcp" target="_blank" rel="noopener">m3ui-mcp</a>, by
          <a href="https://github.com/smerechuk" target="_blank" rel="noopener">smerechuk</a>,
          is a local MCP server with a knowledge base for M3UI Vue, the Nuxt module and the Material 3 guidelines. Any agent
          that speaks MCP (Claude Code, Cursor, Kiro…) can use it to:
        </p>
      </GuideSection>

      <ul class="mcp-can">
        <li>
          <span aria-hidden="true" class="mcp-icon bg-primary-container text-on-primary-container"><MIcon name="search" /></span>
          <span>search components, composables, directives, theme tokens, icons and locale keys (English names, with synonyms and typo tolerance);</span>
        </li>
        <li>
          <span aria-hidden="true" class="mcp-icon bg-secondary-container text-on-secondary-container"><MIcon name="data_object" /></span>
          <span>read a component's full API, generated from the library's own <code>api.json</code>, plus curated notes and examples;</span>
        </li>
        <li>
          <span aria-hidden="true" class="mcp-icon bg-tertiary-container text-on-tertiary-container"><MIcon name="menu_book" /></span>
          <span>follow Material 3 and Expressive guidelines and recipes for common screens;</span>
        </li>
        <li>
          <span aria-hidden="true" class="mcp-icon bg-primary-container text-on-primary-container"><MIcon name="fact_check" /></span>
          <span>
            check a template it wrote (<code>check_template</code>):
            unknown components, props, events or slots, values outside a prop's options, wrong imports, with line numbers.
          </span>
        </li>
      </ul>

      <GuideCallout tone="tip" icon="verified_user" title="Local and read-only">
        <p>
          It runs on your machine, over stdio, and only reads its own files: it works offline (npx only downloads the
          package the first time), runs no commands and writes nothing. It's a community project, not maintained here. Needs Node.js 24.11 or newer.
        </p>
      </GuideCallout>

      <div class="mt-6 flex flex-col gap-10">
        <GuideStep :n="1" title="Install" :level="3">
          <GuideCommand :code="mcpInstallCode" :pm="false" />
        </GuideStep>

        <GuideStep :n="2" title="Connect it to your agent" :level="3" last>
          <p>
            Claude Code: <code>claude mcp add</code> registers a
            server only for the folder you run it in (its default <code>local</code>
            scope), so running it in some other folder leaves it unavailable in your own projects. Add
            <code>--scope user</code> to have it everywhere, or run it
            from each project's root.
          </p>
          <GuideCommand :code="mcpClaudeUserCode" :pm="false" label="Claude Code · user scope" />
          <GuideCommand :code="mcpClaudeProjectCode" :pm="false" label="Claude Code · one project" />
          <p>
            Other clients: add it to their <code>mcp.json</code>
            (or a <code>.mcp.json</code> in your project):
          </p>
          <GuideCode label="mcp.json" icon="data_object" :code="mcpJsonCode" language="json" />
          <GuideCallout tone="neutral" icon="desktop_windows" title="Windows">
            <p>
              On Windows, a client that doesn't start commands through a shell needs
              <code>"command": "cmd"</code> and
              <code>"args": ["/c", "npx", "-y", "m3ui-mcp"]</code>.
            </p>
          </GuideCallout>
          <p>
            Its <a href="https://github.com/smerechuk/m3ui-mcp#readme" target="_blank" rel="noopener">README</a> lists every tool.
          </p>
        </GuideStep>
      </div>
    </div>
  </div>
</template>

<style scoped>
.mcp-can {
  display: grid;
  gap: 0.75rem;
  margin: 0;
  padding: 0;
  list-style: none;
}
@media (min-width: 768px) {
  .mcp-can {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
.mcp-can > li {
  display: flex;
  min-width: 0;
  align-items: flex-start;
  gap: 1rem;
  border-radius: 1.75rem;
  background: var(--color-surface-container-low);
  padding: 1rem 1.25rem;
  color: var(--color-on-surface-variant);
  font-size: var(--text-body-large);
  line-height: var(--text-body-large--line-height);
  overflow-wrap: break-word;
}
.mcp-can > li > span:last-child {
  min-width: 0;
}
.mcp-can code {
  border-radius: 0.5rem;
  background: var(--color-surface-container-high);
  color: var(--color-primary);
  padding: 0.1em 0.4em;
  font-family: var(--font-mono, ui-monospace, monospace);
  font-size: 0.875em;
}
.mcp-icon {
  display: grid;
  width: 2.75rem;
  height: 2.75rem;
  flex: none;
  place-items: center;
  border-radius: 1rem;
}
</style>
