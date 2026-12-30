<template>
  <div class="page" :style="{ '--primary-color': color, '--secondary-color': '#616161' }">
    <slot></slot>
  </div>
</template>

<script>
export default {
  name: 'PageSheet',
  props: {
    color: { type: String, required: true },
  },
}
</script>

<style>
.page {
  min-height: 1280px;
  width: 890px;
  margin: 24px auto 24px;
  box-shadow: 0px 3px 1px -2px rgba(0,0,0,0.2), 0px 2px 2px 0px rgba(0,0,0,0.14), 0px 1px 5px 0px rgba(0,0,0,0.12);
  background-color: #fff;
  border-radius: 4px;
}
@media print {
  .page {
    box-shadow: none;
  }
}
</style>
