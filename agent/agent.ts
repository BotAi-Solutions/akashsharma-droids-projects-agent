import { defineAgent } from "eve";
import { openai } from "eve/models/openai";

export default defineAgent({
  model: openai("gpt-6-luna"),
  // A learner-facing catalogue assistant: no bash, files, web search or subagents.
  // The kareernxt connection's tools stay available (eve__search / eve__tool).
  defaultTools: false,
});
