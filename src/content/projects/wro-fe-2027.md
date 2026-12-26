---
name: wro-fe-2027
lang: TypeScript
summary: >-
  Unofficial interactive 3D study tool for the WRO 2027 Future Engineers Smart
  Warehouse challenge with scenarios, robot routes, physical limits, and
  rulebook citations.
status: active
category: robotics
tags: [typescript, react, threejs, rapier3d, zustand, wro]
updated: 2026-12-26
github: https://github.com/ralvarez-apps/wro-fe-2027
demo: https://wro.ralvarez.dev/fe/2027/
focus: Interactive 3D Smart Warehouse rulebook scenarios and scoring study tool.
pinned: false
---

## The problem

Reading a long robotics competition rulebook makes it slow to visualize blocked
aisles, robot footprint clearances, and how scoring adds up across a run.

## Approach

Built a browser-based 3D visualiser with React, Three.js, React Three Fiber,
Rapier3D, and Zustand where you can pick rulebook or random rounds, play the
run, and click objects to inspect the cited rulebook page.

## What I wanted to learn

Modeling physical competition constraints and interactive 3D scene playback
cleanly in the browser for WRO 2027 prep.
