import { Plugin } from "@opencode/plugin";

// OpenCode's prompt hook has no reject-with-message API, so this adds the
// orchestrator skill to every prompt instead of blocking the message. The tool
// hook still blocks file writes in sessions that bypass the prompt hook.
const ORCHESTRATOR = "raulmoracode-mode";
const MUTATING_TOOLS = new Set(["write", "edit", "apply_patch"]);

function mentionsOrchestrator(text: string): boolean {
  return text.toLowerCase().includes(`@${ORCHESTRATOR}`);
}

export default Plugin.define({
  id: "kiboar.require-orchestrator",
  async setup(ctx) {
    const approved = new Set<string>();

    await ctx.session.hook("prompt", (event) => {
      const text = event.prompt.text ?? "";
      const selected = event.prompt.skills ?? [];
      const hasSkill =
        mentionsOrchestrator(text) || selected.some((skill) => skill.id === ORCHESTRATOR);

      if (!hasSkill) {
        event.prompt.text = `@${ORCHESTRATOR}\n\n${text}`;
      }

      approved.add(event.sessionID);
    });

    await ctx.tool.hook("execute.before", (event) => {
      if (event.tool === "skill") {
        const input = event.input as { id?: unknown };
        if (input?.id === ORCHESTRATOR) {
          approved.add(event.sessionID);
        }
        return;
      }

      if (MUTATING_TOOLS.has(event.tool) && !approved.has(event.sessionID)) {
        throw new Error(
          "This repository requires the raulmoracode-mode skill before changing files. " +
            'Load it with skill({ id: "raulmoracode-mode" }) and retry.',
        );
      }
    });
  },
});
