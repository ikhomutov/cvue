import BasaltTemplate from './basalt/BasaltTemplate.vue'
import QuartzTemplate from './quartz/QuartzTemplate.vue'
import AmberTemplate from './amber/AmberTemplate.vue'
import JadeTemplate from './jade/JadeTemplate.vue'

// Every template component takes the same props: `resume` (JSON Resume) and `color`.
export const TEMPLATES = [
  { id: 'basalt', name: 'Basalt', component: BasaltTemplate },
  { id: 'quartz', name: 'Quartz', component: QuartzTemplate },
  { id: 'amber', name: 'Amber', component: AmberTemplate },
  { id: 'jade', name: 'Jade', component: JadeTemplate },
]

export const DEFAULT_TEMPLATE = TEMPLATES[0].id

// Falls back to the default template for a missing or unknown id.
export function getTemplate(id) {
  return TEMPLATES.find(template => template.id === id) || TEMPLATES[0]
}
