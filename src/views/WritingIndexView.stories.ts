import { writingPosts } from "../stories/fixtures";
import WritingIndexView from "./WritingIndexView.astro";

export default {
  title: "Views/WritingIndex",
  component: WritingIndexView,
  parameters: { layout: "fullscreen" },
};

export const Empty = { args: { posts: [] } };
export const WithPosts = { args: { posts: writingPosts } };
