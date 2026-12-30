<template>
  <section class="section">
    <h3 v-if="title" class="section-title">
      {{ title }}
    </h3>
    <div class="section-content">
      <slot></slot>
    </div>
  </section>
</template>
<script>
export default {
  name: 'SectionItem',
  props: {
    title: {
      type: String,
    }
  }
}
</script>
<style>
.section {
  padding-bottom: 16px;
}
.section .section-title {
  color: var(--primary-color);
  text-align: center;
  font-size: 18px;
  line-height: 1.2;
  padding: 3px 32px;
  margin-top: 0px;
  margin-bottom: 12px;
  text-transform: uppercase;
  border-bottom: 1px solid black;
  border-top: 1px solid black;
}
.section .section-content {
  padding-left: 32px;
  padding-right: 32px;
}
</style>
