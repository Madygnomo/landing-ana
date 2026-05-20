AFRAME.registerComponent('responsive-tv', {
  init() {
    this.adjust()
    window.addEventListener('resize', () => this.adjust())
  },

  adjust() {
    const isMobile = window.innerWidth <= 768
    const tvScale = isMobile ? '2.5 2.5 2.5' : '8 8 8'
    const camPos = isMobile ? '0 0.5 4' : '0 0.5 7'
    const target = isMobile ? '0 -0.8 -1.5' : '0 -0.8 -2.5'

    this.el.setAttribute('scale', tvScale)

    const camRig = document.getElementById('camera-rig')
    if (camRig) {
      camRig.setAttribute('position', camPos)
      const oc = camRig.components['orbit-controls']
      if (oc) {
        oc.data.target.x = parseFloat(target.split(' ')[0])
        oc.data.target.y = parseFloat(target.split(' ')[1])
        oc.data.target.z = parseFloat(target.split(' ')[2])
        if (oc.controls) {
          oc.controls.target.copy(oc.data.target)
        }
      }
    }
  },
})
