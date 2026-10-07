/**
 * The diagrams on the case studies. Every label comes from the project's own
 * case study (src/content/projects) or its summary; nothing here is new
 * information about the project. If a case study changes, change the diagram.
 */

export interface FlowNode {
  title: string;
  note?: string;
}

export interface FlowStage {
  label: string;
  nodes: FlowNode[];
}

export interface FlowDiagramData {
  /** What the picture shows, in a sentence, for the caption and for assistive technology. */
  caption: string;
  stages: FlowStage[];
}

export const diagrams: Record<string, FlowDiagramData> = {
  ralvaskills: {
    caption: 'How a skill gets from the registry to a machine, and how the MCP finds it.',
    stages: [
      {
        label: 'registry',
        nodes: [{ title: 'skills', note: 'declared and versioned' }],
      },
      {
        label: 'rsk',
        nodes: [
          { title: 'rsk CLI', note: 'caches, versions and shares' },
          { title: 'rsk MCP', note: 'discovers, suggests for each project, installs' },
        ],
      },
      {
        label: 'every machine',
        nodes: [
          { title: '~/.claude/skills', note: 'Claude Code' },
          { title: '~/.config/opencode/skills', note: 'OpenCode' },
        ],
      },
    ],
  },
  vtitan: {
    caption: 'The layers of the robot, from what it sees to the code that acts on it.',
    stages: [
      {
        label: 'perception',
        nodes: [{ title: 'YOLO', note: 'object detection on a Raspberry Pi' }],
      },
      {
        label: 'autonomy',
        nodes: [
          { title: 'Python', note: 'testable off the robot' },
          { title: 'Go', note: 'testable off the robot; compiled, so faster' },
        ],
      },
      {
        label: 'on top of it all',
        nodes: [
          { title: 'ROS2' },
          { title: 'documentation', note: 'the robot treated as a system, not a script' },
        ],
      },
    ],
  },
};
