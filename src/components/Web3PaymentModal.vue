<template>
  <PaymentCheckoutModal
    :visible="true"
    product-id="pro_model"
    @close="$emit('close')"
    @paid="onPaid"
  />
</template>

<script setup lang="ts">
import PaymentCheckoutModal from './PaymentCheckoutModal.vue'
import type { PaymentOrder } from '@/api/paymentService'

const emit = defineEmits<{
  close: []
  verified: [order?: PaymentOrder]
}>()

function onPaid(order: PaymentOrder) {
  emit('verified', order)
}
</script>
