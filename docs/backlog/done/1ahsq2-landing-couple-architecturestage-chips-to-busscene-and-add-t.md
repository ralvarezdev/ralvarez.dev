---
title: 'Landing: couple ArchitectureStage chips to BusScene and add tactile motion craft'
priority: p2
section: ralvarez-dev
topics:
    - site
    - landing
    - motion
    - scenes
related:
    - ralvarez-dev#00sym9
    - ralvarez-dev#4mxngf
    - ralvarez-dev#y3c7gp
---
- Couple the protocol chips (`OPC UA`, `Modbus`, `MQTT`, `MCP`, `REST`, `gRPC`) in `ArchitectureStage.astro` to `BusScene` so hovering or clicking a chip fires `burst(nodeId)` and highlights its end-to-end route live in the 3D/ASCII bus below.
- Add tactile instrument craft across landing bands per `motion-designer` v1.3.0 and `landing-page-designer` v1.5.0: fine-pointer 1px specular borders (`mask-composite: exclude`, zero text blur, hidden on reduced motion and `forced-colors`), `:active` press detents (`scale(0.97)`), restrained magnetic CTA wrappers (`<= 4px`), scroll-step `IntersectionObserver` stage pulses (zero scroll-jacking), and native `<details>::details-content` smooth disclosure for the Spanish bio in `LandingFooter.astro`.
- Verify transform-only scroll-driven choreography (`animation-timeline: view()` never animates text opacity), JS-off parity, `?freeze` stability, and `task verify` green.
