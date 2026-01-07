import antfu from '@antfu/eslint-config'

export default antfu({
  formatters: {
    css: true,
    html: true,
  },
  rules: {
    'style/brace-style': 'off',
    'regexp/no-unused-capturing-group': 'off',
    'antfu/top-level-function': 'off',
    'vue/singleline-html-element-content-newline': 'off',
    'antfu/if-newline': 'off',
    'prefer-promise-reject-errors': 'off',
  },
})
