<script setup lang="ts">
import PageHeader from '@/components/PageHeader.vue'
import OverviewGrid from '@/components/OverviewGrid.vue'

const components = [
  { name: 'MVideoPlayer', description: 'Media3\'s Material 3 video player: subtitles, chapters, gestures, keys, full screen, picture in picture and HLS.' },
  { name: 'MAudioPlayer', description: 'An audio player: Media3\'s mini controller, or a full bar with shuffle, repeat, speed and volume.' },
  { name: 'MAudioRecorder', description: 'Records voice notes with a live waveform; out as a Blob with duration and peaks.' },
  { name: 'MWaveform', description: 'An audio waveform to seek in, with regions, trim handles, markers, zoom and a map.' },
  { name: 'MEqualizer', description: 'A graphic equalizer: paint the bands, presets, preamp, bypass and the live spectrum behind them.' },
  { name: 'MKeyframeTimeline', description: 'An animation or video timeline: tracks of keyframes and clips, easing, snapping, loop and zoom.' },
  { name: 'MCameraCapture', description: 'Takes a photo with the device\'s camera: preview, shutter, front / back, retake; out as a Blob.' },
  { name: 'MQRScanner', description: 'Reads QR codes and barcodes with the camera through an M3 viewfinder (BarcodeDetector, or your own reader).' },
  { name: 'MImageAnnotator', description: 'Boxes, polygons, points and lines on an image, with labels, zoom and undo.' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">Media</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        Players for video and audio, ported from Media3's Material 3 UI for Compose, with the lock screen's media
        controls, and useMediaPlayer for a player of your own. All from the /media entry point, with no dependencies
        (hls.js only if you stream HLS where the browser can't).
      </p>
    </PageHeader>

    <OverviewGrid :items="components" base="/components/media" />
  </div>
</template>
