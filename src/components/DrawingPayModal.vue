<template>
  <PaymentCheckoutModal
    :visible="true"
    product-id="ai_canvas"
    @close="$emit('close')"
    @paid="onPaid"
  />
</template>

<script setup lang="ts">
import PaymentCheckoutModal from './PaymentCheckoutModal.vue'
import type { PaymentOrder } from '@/api/paymentService'

const emit = defineEmits<{
  close: []
  unlocked: [order?: PaymentOrder]
}>()

function onPaid(order: PaymentOrder) {
  emit('unlocked', order)
}
</script>
