<script setup lang="ts">
import { ref } from 'vue'
import { MApprovalRequest, MButton } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import PageHeader from '@/components/PageHeader.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'

type Status = 'pending' | 'approved' | 'denied' | 'always'

// ── Three risk levels ──
const readStatus = ref<Status>('pending')
const emailStatus = ref<Status>('pending')
const deployStatus = ref<Status>('pending')
const log = ref<string[]>([])
function record(line: string) {
  log.value.unshift(line)
}
function reset() {
  readStatus.value = 'pending'
  emailStatus.value = 'pending'
  deployStatus.value = 'pending'
  log.value = []
}

// ── Editing the arguments ──
const editStatus = ref<Status>('pending')
const sent = ref<unknown>(null)

const props: PropDef[] = [
  { name: 'tool', type: 'string', description: 'The tool\'s name (delete_branch)' },
  { name: 'title', type: 'string', default: '"Allow {tool}?"', description: 'The question' },
  { name: 'description', type: 'string', description: 'Why the agent wants to run it, or what it will do' },
  { name: 'args', type: 'unknown', description: 'The arguments: an object or array shows as a JSON tree, anything else as text' },
  { name: 'risk', type: "'low' | 'medium' | 'high'", default: "'medium'", description: 'Colors the icon and the chip (secondary, tertiary, error); high also outlines the card and makes Approve an error button' },
  { name: 'status (v-model)', type: "'pending' | 'approved' | 'denied' | 'always'", default: "'pending'", description: 'Pending, or what was decided; once decided the buttons fold away' },
  { name: 'icon', type: 'string', description: 'A Material Symbol instead of the risk\'s shield' },
  { name: 'editable', type: 'boolean', default: 'false', description: 'Lets the user edit the arguments as JSON before approving (invalid JSON blocks Approve)' },
  { name: 'allowAlways', type: 'boolean', default: 'true', description: 'Shows "Always allow"' },
  { name: 'expandDepth', type: 'number', default: '2', description: 'Levels of the arguments tree expanded at first' },
  { name: 'disabled', type: 'boolean', default: 'false', description: 'Disables the buttons (while the decision is being sent)' },
]
const events: EventDef[] = [
  { name: 'approve', payload: 'args', description: 'Approved, with the arguments to run with (the edited ones if edited)' },
  { name: 'deny', description: 'Denied' },
  { name: 'always', payload: 'args', description: '"Always allow" was chosen' },
  { name: 'update:status', payload: 'status', description: 'A decision was made' },
]
const slots: SlotDef[] = [
  { name: 'default', description: 'Extra content above the arguments (a diff, a preview)' },
  { name: 'args', scope: '{ args }', description: 'Replaces the arguments view' },
  { name: 'actions', description: 'Extra buttons in the actions row, before Deny' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MApprovalRequest</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        An AI agent asking permission before it runs a tool: which tool, why, the arguments it would pass (as an
        <router-link to="/components/editors/mjsonviewer">MJsonViewer</router-link> tree, editable as JSON), how risky
        it is, and Approve, Deny and Always allow. Once decided, the buttons fold away and the outcome appears with an
        M3 fade-through. <code>status</code> is a v-model, so a decision made elsewhere (a policy, another device)
        shows too. Not an M3 component; built from M3 parts.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Low, medium and high risk"
      description="Decide each request; the log shows what the agent receives."
      :code="`<MApprovalRequest
  v-model:status=&quot;status&quot;
  tool=&quot;deploy_production&quot;
  risk=&quot;high&quot;
  description=&quot;Deploys commit 4f2a9c1 to production. 12,400 users are online.&quot;
  :args=&quot;{ service: 'web', commit: '4f2a9c1', strategy: 'rolling', regions: ['eu-west', 'us-east'] }&quot;
  :allow-always=&quot;false&quot;
  @approve=&quot;(args) => agent.resume(args)&quot;
  @deny=&quot;agent.cancel()&quot;
/>`"
    >
      <div class="flex w-full max-w-2xl flex-col gap-3">
        <MApprovalRequest
          v-model:status="readStatus"
          tool="read_file"
          risk="low"
          description="Reads the project's README to answer your question."
          :args="{ path: 'README.md' }"
          @approve="record('approve read_file')"
          @always="record('always allow read_file')"
          @deny="record('deny read_file')"
        />
        <MApprovalRequest
          v-model:status="emailStatus"
          tool="send_email"
          title="Send this email?"
          risk="medium"
          description="Sends the summary to the design team."
          :args="{ to: ['design@m3ui.dev'], subject: 'Weekly summary', attachments: 1 }"
          @approve="record('approve send_email')"
          @always="record('always allow send_email')"
          @deny="record('deny send_email')"
        />
        <MApprovalRequest
          v-model:status="deployStatus"
          tool="deploy_production"
          risk="high"
          description="Deploys commit 4f2a9c1 to production. 12,400 users are online."
          :args="{ service: 'web', commit: '4f2a9c1', strategy: 'rolling', regions: ['eu-west', 'us-east'] }"
          :allow-always="false"
          @approve="record('approve deploy_production')"
          @deny="record('deny deploy_production')"
        />
        <div class="flex items-start gap-3">
          <MButton variant="text" icon="restart_alt" @click="reset">Reset</MButton>
          <pre v-if="log.length" class="max-h-24 flex-1 overflow-auto rounded-lg bg-surface-container px-3 py-2 font-mono text-body-small text-on-surface-variant">{{ log.join('\n') }}</pre>
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Edit before approving"
      description="With editable, Edit arguments turns the tree into JSON; broken JSON blocks Approve, and Approve sends the edited arguments."
      :code="`<MApprovalRequest
  v-model:status=&quot;status&quot;
  tool=&quot;create_calendar_event&quot;
  risk=&quot;low&quot;
  editable
  :args=&quot;{ title: 'Design review', start: '2026-12-15T10:00', minutes: 45, guests: ['ana@m3ui.dev', 'li@m3ui.dev'] }&quot;
  @approve=&quot;(args) => (sent = args)&quot;
/>`"
    >
      <div class="flex w-full max-w-2xl flex-col gap-3">
        <MApprovalRequest
          v-model:status="editStatus"
          tool="create_calendar_event"
          risk="low"
          icon="event"
          editable
          :args="{ title: 'Design review', start: '2026-12-15T10:00', minutes: 45, guests: ['ana@m3ui.dev', 'li@m3ui.dev'] }"
          @approve="(args) => (sent = args)"
          @always="(args) => (sent = args)"
        />
        <div class="flex items-start gap-3">
          <MButton variant="text" icon="restart_alt" :disabled="editStatus === 'pending'" @click="editStatus = 'pending'; sent = null">Ask again</MButton>
          <pre v-if="sent" class="flex-1 overflow-auto rounded-lg bg-surface-container px-3 py-2 font-mono text-body-small text-on-surface-variant">{{ JSON.stringify(sent, null, 2) }}</pre>
        </div>
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="events" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="slots" />

    <ComponentPager current="MApprovalRequest" />
  </div>
</template>
