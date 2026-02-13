<script setup lang="ts">
defineProps<{
  label: string
  modelValue: string
  required?: boolean
  maxlength?: number
  placeholder?: string
  error?: string
  type?: string
}>()

defineEmits<{
  'update:modelValue': [value: string]
}>()
</script>

<template>
  <div class="form-group">
    <label class="form-label">
      {{ label }}
      <span v-if="required" class="required">*</span>
    </label>
    <input
      class="form-control"
      :class="{ 'is-invalid': error }"
      :type="type || 'text'"
      :value="modelValue"
      :maxlength="maxlength"
      :placeholder="placeholder"
      :required="required"
      @input="$emit('update:modelValue', ($event.target as HTMLInputElement).value)"
    />
    <span v-if="error" class="validation-error">{{ error }}</span>
  </div>
</template>

<style scoped>
.form-group {
  margin-bottom: 12px;
}

.form-label {
  display: block;
  font-size: 0.85rem;
  font-weight: 600;
  margin-bottom: 4px;
  color: #374151;
}

.required {
  color: #dc2626;
}

.form-control {
  width: 100%;
  padding: 8px 10px;
  border: 1px solid #d1d5db;
  border-radius: 4px;
  font-size: 0.9rem;
  transition: border-color 0.2s;
}

.form-control:focus {
  outline: none;
  border-color: #1a56db;
  box-shadow: 0 0 0 2px rgba(26, 86, 219, 0.15);
}

.form-control.is-invalid {
  border-color: #dc2626;
}

.validation-error {
  display: block;
  color: #dc2626;
  font-size: 0.8rem;
  margin-top: 2px;
}
</style>
