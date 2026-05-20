const THREE = AFRAME.THREE
import { DitheringPass } from '../dithering-shader/DitheringPass.js'

AFRAME.registerSystem('dithering-effect', {
  init() {
    this.renderTarget = null
    this.ditherPass = null
    this.needsSetup = true
  },

  tick() {
    const scene = this.sceneEl
    if (!scene || !scene.renderer) return
    const renderer = scene.renderer

    if (this.needsSetup) {
      const w = renderer.domElement.width
      const h = renderer.domElement.height
      this.renderTarget = new THREE.WebGLRenderTarget(w, h, {
        minFilter: THREE.LinearFilter,
        magFilter: THREE.LinearFilter,
        format: THREE.RGBAFormat,
      })
      this.ditherPass = new DitheringPass({
        gridSize: 3,
        pixelSizeRatio: 1,
        grayscaleOnly: true,
      })
      this.ditherPass.setSize(w, h)
      this.needsSetup = false

      window.addEventListener('resize', () => {
        const r = scene.renderer
        const w2 = r.domElement.width
        const h2 = r.domElement.height
        if (this.renderTarget) {
          this.renderTarget.setSize(w2, h2)
        }
        if (this.ditherPass) {
          this.ditherPass.setSize(w2, h2)
        }
      })
    }

    // Redirigir el render de A-Frame a nuestro render target
    renderer.setRenderTarget(this.renderTarget)
  },

  tock(time, delta) {
    const scene = this.sceneEl
    if (!scene || !scene.renderer || !this.renderTarget || !this.ditherPass) return

    const renderer = scene.renderer
    const deltaSec = delta / 1000

    // Restaurar render target a la pantalla y renderizar el quad dithereado
    renderer.setRenderTarget(null)
    this.ditherPass.render(renderer, this.renderTarget.texture, deltaSec)
  },
})
