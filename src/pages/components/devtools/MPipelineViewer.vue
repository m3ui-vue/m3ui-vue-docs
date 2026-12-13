<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import { MPipelineViewer, MButton, MCard, MChip } from '@m3ui-vue/m3ui-vue'
import type { PipelineStage, PipelineJob } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import PageHeader from '@/components/PageHeader.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'

// A pipeline that runs for real (on timers): each job takes `takes` ms; `fails` makes one fail the first time
interface SimJob extends PipelineJob { takes: number; fails?: boolean }
function freshPipeline(): (PipelineStage & { jobs: SimJob[] })[] {
  return [
    { id: 'build', name: 'Build', jobs: [
      { id: 'install', name: 'install', status: 'pending', takes: 2200, caption: 'pnpm 10' },
      { id: 'compile', name: 'compile', status: 'pending', takes: 3200, caption: 'vite build' },
    ] },
    { id: 'test', name: 'Test', jobs: [
      { id: 'unit', name: 'unit tests', status: 'pending', takes: 4200, fails: true, steps: [
        { name: 'Restore cache' }, { name: 'vitest run' }, { name: 'Upload coverage' },
      ] },
      { id: 'e2e', name: 'e2e', status: 'pending', takes: 5200, caption: 'chromium, firefox' },
      { id: 'lint', name: 'lint', status: 'pending', takes: 1800, allowFailure: true, fails: true },
    ] },
    { id: 'package', name: 'Package', jobs: [
      { id: 'docker', name: 'docker image', status: 'pending', takes: 3000, caption: '182 MB' },
    ] },
    { id: 'deploy', name: 'Deploy', jobs: [
      { id: 'staging', name: 'staging', status: 'pending', takes: 2400 },
      { id: 'prod', name: 'production', status: 'pending', takes: 2600, caption: 'manual' },
    ] },
  ]
}
const stages = ref(freshPipeline())
const expanded = ref<string[]>(['unit'])
const selected = ref<string | null>(null)
const log = ref<string[]>([])
let timers: ReturnType<typeof setTimeout>[] = []

function setJob(id: string, patch: Partial<SimJob>) {
  stages.value = stages.value.map((s) => ({ ...s, jobs: s.jobs.map((j) => (j.id === id ? { ...j, ...patch } : j)) }))
}
function findJob(id: string) {
  return stages.value.flatMap((s) => s.jobs).find((j) => j.id === id)!
}
function runJob(job: SimJob, then: () => void) {
  const startedAt = Date.now()
  setJob(job.id, { status: 'running', startedAt, duration: undefined, steps: job.steps?.map((st, i) => ({ ...st, status: i === 0 ? 'running' : 'pending' })) })
  if (job.steps) {
    job.steps.forEach((_, i) => {
      timers.push(setTimeout(() => {
        const cur = findJob(job.id)
        setJob(job.id, { steps: cur.steps?.map((st, k) => ({ ...st, status: k < i + 1 ? 'success' : k === i + 1 ? 'running' : 'pending', duration: k <= i ? Math.round(job.takes / job.steps!.length) : st.duration })) })
      }, ((i + 1) * job.takes) / job.steps!.length - 50))
    })
  }
  timers.push(setTimeout(() => {
    const fail = !!findJob(job.id).fails
    setJob(job.id, {
      status: fail ? 'failed' : 'success',
      duration: Date.now() - startedAt,
      startedAt: undefined,
      fails: false,
      steps: findJob(job.id).steps?.map((st, k, all) => ({ ...st, status: fail && k === all.length - 2 ? 'failed' : fail && k === all.length - 1 ? 'skipped' : 'success' })),
    })
    then()
  }, job.takes))
}
function runStage(i: number) {
  const stage = stages.value[i]
  if (!stage) return
  if (stage.id === 'deploy') {
    runJob(stage.jobs[0]!, () => setJob('prod', { status: 'manual' }))
    return
  }
  let left = stage.jobs.length
  for (const j of stage.jobs) {
    runJob(j, () => {
      if (--left > 0) return
      const blocked = stages.value[i]!.jobs.some((x) => x.status === 'failed' && !x.allowFailure)
      if (blocked) {
        for (const later of stages.value.slice(i + 1)) for (const x of later.jobs) setJob(x.id, { status: 'skipped' })
      } else runStage(i + 1)
    })
  }
}
function restart() {
  timers.forEach(clearTimeout)
  timers = []
  stages.value = freshPipeline()
  log.value = []
  runStage(0)
}
function retry(job: PipelineJob) {
  log.value = [`POST /api/jobs/${job.id}/retry`, ...log.value].slice(0, 4)
  const i = stages.value.findIndex((s) => s.jobs.some((j) => j.id === job.id))
  // Later stages wait again
  for (const later of stages.value.slice(i + 1)) for (const x of later.jobs) setJob(x.id, { status: 'pending', duration: undefined })
  runJob(findJob(job.id), () => {
    const blocked = stages.value[i]!.jobs.some((x) => x.status === 'failed' && !x.allowFailure)
    if (!blocked) runStage(i + 1)
  })
}
function runManual(job: PipelineJob) {
  log.value = [`POST /api/jobs/${job.id}/play`, ...log.value].slice(0, 4)
  runJob(findJob(job.id), () => {})
}
restart()
onBeforeUnmount(() => timers.forEach(clearTimeout))

// A DAG with needs (static)
const dag: PipelineStage[] = [
  { id: 'prepare', name: 'Prepare', jobs: [
    { id: 'deps', name: 'dependencies', status: 'success', duration: 41_000 },
    { id: 'codegen', name: 'codegen', status: 'success', duration: 12_400 },
  ] },
  { id: 'build', name: 'Build', jobs: [
    { id: 'web', name: 'web', status: 'success', duration: 96_000, needs: ['deps', 'codegen'] },
    { id: 'api', name: 'api', status: 'success', duration: 74_000, needs: ['deps'] },
    { id: 'docs', name: 'docs', status: 'success', duration: 33_000, needs: ['deps'] },
  ] },
  { id: 'verify', name: 'Verify', jobs: [
    { id: 'web-test', name: 'web tests', status: 'running', startedAt: Date.now() - 64_000, needs: ['web'] },
    { id: 'api-test', name: 'api tests', status: 'failed', duration: 128_000, needs: ['api'] },
    { id: 'links', name: 'link check', status: 'success', duration: 9_000, needs: ['docs'] },
  ] },
  { id: 'release', name: 'Release', jobs: [
    { id: 'publish', name: 'publish', status: 'pending', needs: ['web-test', 'api-test', 'links'] },
  ] },
]

const props: PropDef[] = [
  { name: 'stages', type: 'PipelineStage[]', description: '{ id, name, jobs, status? }; a stage\'s status rolls up from its jobs (any failure fails it, else anything running runs it…)' },
  { name: 'expanded', type: 'string[]', default: '[]', description: 'Ids of the jobs whose steps are shown (v-model:expanded); clicking a job with steps toggles it' },
  { name: 'selected', type: 'string | null', default: 'null', description: 'The selected job (v-model:selected)' },
  { name: 'orientation', type: "'auto' | 'horizontal' | 'vertical'", default: "'auto'", description: 'Columns, a vertical list, or by its own width' },
  { name: 'breakpoint', type: 'number', default: '600', description: 'Below this width (px, its own) auto shows the vertical list' },
  { name: 'connectors', type: 'boolean', default: 'true', description: 'Draw the lines between jobs' },
  { name: 'columnWidth', type: 'number', default: '232', description: 'Width of a stage column (px)' },
]
const jobProps: PropDef[] = [
  { name: 'id / name', type: 'string', description: 'Identity and label' },
  { name: 'status', type: "'success' | 'failed' | 'running' | 'pending' | 'skipped' | 'canceled' | 'manual'", description: 'Running jobs spin and their outgoing connectors flow; manual ones get a play button' },
  { name: 'duration', type: 'number', description: 'ms; for a running job without it, the time since startedAt (ticks every second)' },
  { name: 'startedAt', type: 'number | Date', description: 'When it started' },
  { name: 'needs', type: 'string[]', description: 'Job ids it waits for; when any job has needs the connectors follow them (a DAG) instead of joining whole stages' },
  { name: 'allowFailure', type: 'boolean', description: 'A failure shows as a warning and doesn\'t fail the stage' },
  { name: 'steps', type: '{ name, status?, duration? }[]', description: 'Listed when expanded' },
  { name: 'retryable', type: 'boolean', default: 'true', description: 'Show retry when failed or canceled' },
  { name: 'caption', type: 'string', description: 'A short line under the name' },
]
const slots: SlotDef[] = [
  { name: 'job', description: "A job card's content", scope: '{ job, stage, status, duration, expanded }' },
  { name: 'stage-header', description: "A stage's header", scope: '{ stage, status, duration }' },
]
const events: EventDef[] = [
  { name: 'select', payload: '(job, stage)', description: 'A job was clicked or Enter pressed on it' },
  { name: 'retry', payload: '(job, stage)', description: 'Retry on a failed or canceled job' },
  { name: 'retry-stage', payload: '(stage)', description: 'Retry on a failed stage\'s header' },
  { name: 'run', payload: '(job, stage)', description: 'Play on a manual job' },
  { name: 'update:expanded', payload: 'string[]', description: 'The expanded jobs changed' },
  { name: 'update:selected', payload: 'string', description: 'The selected job changed' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MPipelineViewer</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A CI/CD pipeline drawn the way GitLab and GitHub Actions do: stages as columns of jobs joined by connectors,
        every job with its status, duration and actions (retry when it failed, play when it waits for a manual start).
        Running jobs spin, their connectors flow and their time ticks; jobs with steps expand in place. Give jobs
        <code>needs</code> and the connectors follow those instead. Wide pipelines scroll sideways, and in a narrow
        container the whole thing turns into a compact vertical list. Arrow keys move between jobs. Not an M3 spec
        component.
      </p>
    </PageHeader>

    <ComponentDemo
      title="A live pipeline"
      description="It runs on timers: unit tests fail the first time (retry them), lint fails but is allowed to, and production waits for its play button. Click unit tests to see its steps."
      :code="`<MPipelineViewer
  v-model:expanded=&quot;expanded&quot;
  v-model:selected=&quot;selected&quot;
  :stages=&quot;stages&quot;
  @retry=&quot;(job) => api.post(\`/jobs/\${job.id}/retry\`)&quot;
  @run=&quot;(job) => api.post(\`/jobs/\${job.id}/play\`)&quot;
/>`"
      :script="`const stages = ref([
  { id: 'build', name: 'Build', jobs: [
    { id: 'install', name: 'install', status: 'success', duration: 2200, caption: 'pnpm 10' },
    { id: 'compile', name: 'compile', status: 'success', duration: 3200 },
  ] },
  { id: 'test', name: 'Test', jobs: [
    { id: 'unit', name: 'unit tests', status: 'running', startedAt: Date.now(), steps: [...] },
    { id: 'lint', name: 'lint', status: 'failed', allowFailure: true, duration: 1800 },
  ] },
  // … update statuses as your CI's webhooks or polling report them
])`"
    >
      <div class="flex w-full flex-col gap-3">
        <div class="flex flex-wrap items-center gap-2">
          <MChip icon="commit">a1f9c3e · feat: checkout v2</MChip>
          <MChip icon="call_split">main</MChip>
          <MButton variant="tonal" size="sm" icon="restart_alt" class="ms-auto" @click="restart">Run again</MButton>
        </div>
        <MPipelineViewer
          v-model:expanded="expanded"
          v-model:selected="selected"
          :stages="stages"
          @retry="retry"
          @run="runManual"
          @retry-stage="(s) => s.jobs.filter((j) => j.status === 'failed').forEach(retry)"
        />
        <pre v-if="log.length" class="overflow-x-auto rounded-md bg-surface-container p-3 font-mono text-body-small text-on-surface-variant">{{ log.join('\n') }}</pre>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Jobs with needs"
      description="When jobs list the jobs they wait for, the connectors follow those dependencies: a DAG rather than stage to stage."
      :code="`<MPipelineViewer :stages=&quot;stages&quot; />
<!-- { id: 'web-test', name: 'web tests', status: 'running', startedAt, needs: ['web'] } -->`"
    >
      <MPipelineViewer :stages="dag" class="w-full" />
    </ComponentDemo>

    <ComponentDemo
      title="Compact, in a narrow container"
      description="The same pipeline in a 360px card: below breakpoint it becomes a vertical list with the stage's color running down the side."
      :code="`<MCard class=&quot;w-[360px]&quot;>
  <MPipelineViewer :stages=&quot;stages&quot; />
</MCard>`"
    >
      <MCard variant="outlined" class="w-full max-w-[360px] p-3">
        <MPipelineViewer :stages="dag" />
      </MCard>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">PipelineJob</h3>
    <PropsTable :props="jobProps" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="slots" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="events" />
    <ComponentPager current="MPipelineViewer" />
  </div>
</template>
