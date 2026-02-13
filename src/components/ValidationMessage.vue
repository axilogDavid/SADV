<script setup lang="ts">
defineProps<{
  message?: string
}>()
</script>

<template>
  <span v-if="message" class="validation-error">{{ message }}</span>
</template>

<style scoped>
.validation-error {
  display: block;
  color: #dc2626;
  font-size: 0.8rem;
  margin-top: 2px;
}
</style>
