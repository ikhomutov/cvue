<template>
  <section-item title="summary">
    <p class="summary">{{ data }}</p>
  </section-item>
</template>
<script>
import SectionItem from '../SectionItem.vue'

export default {
  name: 'SummarySection',
  components: {
    SectionItem,
  },
  props: {
    data: {
      type: String,
      required: true,
    }
  }
}
</script>

<style>
.summary {
  margin: 0;
}
</style>
