---
name: klevor
lang: Python
summary: >-
  Team Steel Bot's robot for WRO 2025 Future Engineers. Python, YOLOv11, a
  Hailo-8 NPU for inference, RPLidar for navigation, serial over the Pi 5.
status: active
category: robotics
tags: [python, yolo, hailo, rplidar, raspberry-pi]
updated: 2026-09-30
github: https://github.com/teamsteelbot/klevor
demo: https://klevor.ralvarez.dev
focus: NPU inference pipeline and lidar-based navigation.
pinned: true
---

## The problem

Same brief as any Future Engineers season, one year earlier: a robot that
operates autonomously in a modelled environment, with the engineering written
up to a standard.

## Approach

Offloaded inference on a Hailo-8 NPU so detection stayed inside the control
loop, with RPLidar handling navigation instead of a marker-following shortcut.

## What I wanted to learn

Whether an edge NPU is worth the complexity at this scale — the short answer
was yes, and it changed the whole perception budget.

## Links

- [github.com/teamsteelbot/klevor](https://github.com/teamsteelbot/klevor)
- [klevor.ralvarez.dev](https://klevor.ralvarez.dev)