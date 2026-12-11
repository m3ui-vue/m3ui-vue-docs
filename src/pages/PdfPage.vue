<script setup lang="ts">
import PageHeader from '@/components/PageHeader.vue'
import OverviewGrid from '@/components/OverviewGrid.vue'

const components = [
  { name: 'MPdfViewer', description: 'A PDF viewer on pdf.js: continuous pages, zoom and pinch, search, thumbnails, outline, and annotations as JSON.' },
  { name: 'MPdfSigner', description: 'Sign and fill a PDF: signature, initials, date and text fields, several signers, and the signed file.' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">PDF</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A PDF viewer with search, thumbnails, the outline and annotations, and usePdf for a viewer of your own. From
        the /pdf entry point, with pdfjs-dist as an optional peer dependency.
      </p>
    </PageHeader>

    <OverviewGrid :items="components" base="/components/pdf" />
  </div>
</template>
