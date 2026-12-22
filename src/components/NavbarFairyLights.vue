<template>
  <div class="fairy-lights-wrap" aria-hidden="true">
    <div class="fairy-lights-track">
      <svg
        v-for="seg in segments"
        :key="seg"
        class="fairy-seg"
        width="132"
        height="18"
        viewBox="0 0 132 18"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <!-- Delicate scalloped champagne-gold wire -->
        <path
          d="M0 2 Q66 12 132 2"
          stroke="var(--festive-gold)"
          stroke-opacity="0.48"
          stroke-width="0.95"
          stroke-linecap="round"
        />
        <!-- Left micro-pearl -->
        <g class="fairy-bulb" :class="`fairy-bulb--d${(seg * 3) % 5}`">
          <line x1="24" y1="5.2" x2="24" y2="7.2" stroke="var(--festive-gold)" stroke-opacity="0.6" stroke-width="0.85" />
          <circle cx="24" cy="9.2" r="4.6" :fill="glowColor(seg, 0)" class="bulb-halo" />
          <circle cx="24" cy="9.2" r="2.1" :fill="coreColor(seg, 0)" />
        </g>
        <!-- Center micro-pearl (lowest point of catenary) -->
        <g class="fairy-bulb" :class="`fairy-bulb--d${(seg * 3 + 1) % 5}`">
          <line x1="66" y1="7" x2="66" y2="9.4" stroke="var(--festive-gold)" stroke-opacity="0.65" stroke-width="0.85" />
          <circle cx="66" cy="11.5" r="5.2" :fill="glowColor(seg, 1)" class="bulb-halo" />
          <circle cx="66" cy="11.5" r="2.35" :fill="coreColor(seg, 1)" />
        </g>
        <!-- Right micro-pearl -->
        <g class="fairy-bulb" :class="`fairy-bulb--d${(seg * 3 + 2) % 5}`">
          <line x1="108" y1="5.2" x2="108" y2="7.2" stroke="var(--festive-gold)" stroke-opacity="0.6" stroke-width="0.85" />
          <circle cx="108" cy="9.2" r="4.6" :fill="glowColor(seg, 2)" class="bulb-halo" />
          <circle cx="108" cy="9.2" r="2.1" :fill="coreColor(seg, 2)" />
        </g>
      </svg>
    </div>
  </div>
</template>

<script setup lang="ts">
const segments = Array.from({ length: 22 }, (_, i) => i)

// Predominantly warm soft champagne gold, accented with frost ivory and muted holly berry
function coreColor(seg: number, pos: number): string {
  const idx = (seg * 3 + pos) % 7
  if (idx === 5) return '#FAF5E4' // soft frost ivory
  if (idx === 6) return '#D6524E' // muted holly berry
  return pos === 1 ? '#F3D58D' : '#E5B85B' // warm champagne gold
}

function glowColor(seg: number, pos: number): string {
  const idx = (seg * 3 + pos) % 7
  if (idx === 5) return 'rgba(250, 245, 228, 0.28)'
  if (idx === 6) return 'rgba(214, 82, 78, 0.24)'
  return 'rgba(229, 184, 91, 0.28)'
}
</script>

<style scoped>
.fairy-lights-wrap {
  position: absolute;
  left: 0;
  right: 0;
  bottom: -14px;
  height: 18px;
  pointer-events: none;
  overflow: hidden;
  z-index: 60;
}

.fairy-lights-track {
  display: flex;
  flex-direction: row;
  flex-wrap: nowrap;
  align-items: flex-start;
  width: max-content;
}

.fairy-seg {
  flex-shrink: 0;
  display: block;
}

.fairy-bulb {
  transform-box: fill-box;
  transform-origin: center;
  animation: fairy-twinkle 3.6s ease-in-out infinite;
}

.fairy-bulb--d0 { animation-delay: 0s;    animation-duration: 3.4s; }
.fairy-bulb--d1 { animation-delay: 0.7s;  animation-duration: 4.1s; }
.fairy-bulb--d2 { animation-delay: 1.5s;  animation-duration: 3.8s; }
.fairy-bulb--d3 { animation-delay: 2.2s;  animation-duration: 4.4s; }
.fairy-bulb--d4 { animation-delay: 1.1s;  animation-duration: 3.2s; }

@keyframes fairy-twinkle {
  0%, 100% { opacity: 0.96; transform: scale(1); }
  50%      { opacity: 0.48; transform: scale(0.88); }
}

@media (prefers-reduced-motion: reduce) {
  .fairy-bulb {
    animation: none;
    opacity: 0.85;
  }
}
</style>
