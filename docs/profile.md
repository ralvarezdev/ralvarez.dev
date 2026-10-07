# Profile

> **Highest-precedence doc in this repo.** All site content is generated from
> this file — never from a mockup. The mockups in `../mockups/ui-proposals/` contain
> invented copy that contradicts this file (wrong city, 26 fictional projects,
> an "open to work" claim). Where they disagree, this file wins.
>
> See `README.md` for the full precedence order.

Source of truth for personal content on ralvarez.dev. Filled in via interview.

## Identity

- **Name:** Ramón Álvarez
- **Title / tagline:** Computer engineer building future solutions
- **Location:** Maracaibo, Venezuela
- **Nationality:** Spanish
- **Current work:** Remote at Automation Labs (AI company)
- **Availability:** Not looking for new jobs. Goal of the site is to build and expose the portfolio.

## Links

- **GitHub:** https://github.com/ralvarezdev
- **LinkedIn:** https://www.linkedin.com/in/ralvarezdev
- **Contact email:** inquiries@ralvarez.dev
- **Other socials:** exist but are not public yet (do not link)

## Bio

**DRAFT — edit freely.**

- **EN:** I'm Ramón Álvarez, a computer engineer from Maracaibo, Venezuela, building future solutions. I completed my computer engineering studies at Universidad Rafael Urdaneta, Cum Laude, and work remotely as a Backend Engineer at Automation Labs, where we build AI solutions for industry. I care about distributed systems, clean architecture and developer tooling, and I've led teams to national robotics competitions, designing the architecture, programming the robots and training their models.
- **ES:** Soy Ramón Álvarez, ingeniero en computación de Maracaibo, Venezuela, construyendo soluciones del futuro. Terminé mis estudios de ingeniería en computación en la Universidad Rafael Urdaneta, Cum Laude, y trabajo de forma remota como Backend Engineer en Automation Labs, donde desarrollamos soluciones de IA para la industria. Me interesan los sistemas distribuidos, la arquitectura limpia y las herramientas para desarrolladores, y he liderado equipos hasta competencias nacionales de robótica, diseñando la arquitectura, programando los robots y entrenando sus modelos.

## Education

- **Universidad Rafael Urdaneta** (Maracaibo) — Ingeniero en Computación
  - 2022 – 2026. Thesis presented; degree title not yet issued. **Cum Laude** is safe to state: the average is already final, so the honour is certain. Say it as "Cum Laude", not as an issued degree.
  - **Thesis:** Distributed architecture with NATS for industrial telemetry, using hexagonal architecture. Consumes OPC UA, Modbus and MQTT, and exposes data through MCP, REST and gRPC. Project name: **uns-platform**.
  - The **idea** can be explained publicly (architecture, protocols). The **source code** is not public: no PDF/repo link.
  - **Certifications / courses:** Cevaz Teens Course

## Experience

- **Backend Engineer**, Automation Labs (AI company, remote)
  - Started as an intern, then moved to a full role after the internship ended. Works on AI solutions for industry.
  - Internship Aug 2025 – ~Nov 2025, then continued as Backend Engineer (current).
  - Work is confidential: do not describe specifics.
- No earlier professional experience.

## Achievements

- Qualified for national competitions as **Team Leader and main programmer** (designed the architecture, built the robots, trained the models). Did not win.
  - **ORC 2025** — Olimpiadas de Robótica Creativa (line followers)
  - **WRO 2025** — Future Engineers
  - **WRO 2026** — Future Engineers (already held)
  - Teams: **Lightning Bolt** (ORC 2025; the team can be named, its source code is not public), **Steel Bot** (WRO 2025, robot *Klevor*), **Voltimor** (WRO 2026, robot *vTitan*)
  - Next: **WRO 2027 Future Engineers**

## Skills

- **Spoken languages:** Spanish, English
- **Programming languages:** Go, Python, JavaScript, C++, some Rust (limited)
- **Go / backend:** Gin, SQLc, Goose, gRPC, ConnectRPC, Protobuf, REST APIs
- **Messaging / data:** NATS, PostgreSQL, Redis
- **AI:** MCP SDKs, Google ADK, DeepSeek model integrations, RAG, AI agents, AI skills, YOLO
- **Tooling / DevOps:** Taskfile, Mise, Docker, Docker Compose, UV, Pixi, GitHub CI/CD, Cloudflare Tunnels, Cloudflare R2
- **Frontend:** React
- **Hardware:** Raspberry Pi 5, Pi Zero 2 W, Pi Pico 2 W, Hailo NPU (26 TOPS)

## Projects

Public now:
- **ralvaskills** (CLI: **rsk**) — Personal, ever-growing collection of AI skills for OpenCode and Claude Code; enforces strict clean architecture and professional standards. Go (plus Python). https://github.com/ralvarezdev/ralvaskills · https://skills.ralvarez.dev
- **vTitan** — Team Voltimor's WRO 2026 Future Engineers robot: documentation and autonomous code. Python, Go, ROS2, YOLO object detection, Raspberry Pi, LEGO. https://github.com/teamvoltimor/vtitan
- **Klevor** — Team Steel Bot's WRO 2025 Future Engineers robot: documentation and autonomous code. Python, YOLOv11, Raspberry Pi 5, Hailo-8 NPU, RPLidar C1, serial communication. https://github.com/teamsteelbot/klevor · https://klevor.ralvarez.dev
- **rsk** — the CLI of ralvaskills (same project, not a separate entry). Caches, versions and shares skills across machines.

The thesis, **uns-platform**, is also listed as a project, with no repository link: the idea is explained and the source code is not public. It is the one entry that may omit `github`, and only with `source: private` in its frontmatter.

Not public yet: automation and personal apps/tools. Automation Labs work is confidential and stays off the site.
- **Featured on home:** ralvaskills, vTitan, Klevor
- **Current focus** (shown on the home and `/now`; confirmed accurate):
  - ralvaskills: Registry caching and version pinning across machines.
  - vTitan: Perception and autonomous task reliability for WRO 2026.
  - Klevor: NPU inference pipeline and lidar-based navigation.
- **Project facts** (confirmed by the owner):
  - Klevor is the WRO Future Engineers 2025 edition; vTitan is the 2026 edition of the same competition. Klevor's inference ran at around 30 fps on the NPU. Do not claim a rejected marker-following design.
  - vTitan: both the Python and the Go code are built to be testable off-robot; the Go effort also compiles the programs to make them faster.
  - ralvaskills: what matters is the whole skills framework: the CI/CD, the versioning, the `rsk` CLI, and now its MCP, which helps discover skills, suggests them per project, and installs them.

## Hobbies

- Gaming on Linux (Heroic launcher). Favorite sagas: Fallout, The Last of Us, Uncharted. Still plays new titles.
- Self-hosts Minecraft servers with friends on the local network, running on his laptop in Docker, with a custom backup setup.

## Facts

Public, light-hearted lines for the site (the about page). Drawn from Hobbies and Uses; add new ones here first.

## Uses / Preferences

- **OS:** Fedora
- **Editor:** Zed
- **Laptop:** Gigabyte A16, RTX 4050, Intel i7 13th gen, 32 GB RAM, 1 TB + 500 GB NVMe Gen 4x4
- **Theme:** Tokyo Night
- **Desktop:** GNOME 50 (likes how smooth the whole design is)
- **Terminal:** GNOME Terminal
- **Shell:** zsh
- **Mono font:** GNOME Monospace (current)

## In memoriam

Adapted from the owner's `memorial.md` in the vtitan repo (Spanish original, shortened and translated). Nothing beyond it:

- **Javier Pérez** ([@kaucrow](https://github.com/kaucrow)), 2005 – 2026 — friend and university classmate. The link is approved.
- **Luna Margarita**, 2014 – 2026 — the family's dog for almost twelve years.

Left out on purpose: the cause of death and the exact dates. The photos from the source are not used.

Art: Javier's GitHub avatar (a bird against a night sky, pixel art) is redrawn on a 46 by 46 grid beside his entry, in the page's colours (`src/lib/memoriam-art.ts`). Luna gets the same treatment once the owner gives a reference; until then she has text only.

Placement: its own page, `/memorial`, listed in the explorer below `projects/`. Quiet, no animation. It is no longer a block on `/about`.

## Site decisions

- **Languages:** English and Spanish. Build the English site first, then the Spanish version (the bio already has both; `identity.bio.es` stays).
- **Writing:** maybe later; topics undecided
- **"Beyond code" About paragraph:** undecided
