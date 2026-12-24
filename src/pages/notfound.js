export default {
  title: 'Page not found',
  render() {
    return `<section class="nf" data-theme="signal"><div class="nf__inner"><h1 class="display t-mega">Nothing here.</h1><p class="lead">That page doesn\u2019t exist, or it moved.</p><a class="btn btn--solid" href="/" data-link><span class="btn__t">Back to the start</span></a></div></section>`
  },
  mount({ setTheme }) { setTheme('signal'); return { destroy() {} } },
}
