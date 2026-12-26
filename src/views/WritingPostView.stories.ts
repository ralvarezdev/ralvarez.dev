import { postToc, writingPosts } from "../stories/fixtures";
import WritingPostView from "./WritingPostView.astro";

export default {
  title: "Views/WritingPost",
  component: WritingPostView,
  parameters: { layout: "fullscreen" },
  args: {
    post: writingPosts[0],
    toc: postToc,
    slots: {
      default:
        '<h2 id="the-problem">The problem</h2><p>Example article body.</p><h2 id="the-approach">The approach</h2><p>More body.</p>',
    },
  },
};

export const Default = {};
