// Sea Rescue: five missions for a pre-reader. Every mission has one creature who
// needs help and one tool that fixes the problem; the other two tools are
// "not quite" choices. `say` is read out loud (and shown), so no reading is needed.
export const TOOLS = {
  scissors: { id: "scissors", name: "Cutters" },
  torch: { id: "torch", name: "Torch" },
  crane: { id: "crane", name: "Lifter" },
  bubbles: { id: "bubbles", name: "Bubble jet" },
  food: { id: "food", name: "Snack" },
};

export const MISSIONS = [
  {
    id: "turtle",
    creature: "Tilly the turtle",
    problem: "net",
    say: "Oh no! Tilly the turtle is tangled in a net. What can we use to help her?",
    thanks: "Hooray! Tilly is free!",
    tool: "scissors",
    choices: ["torch", "scissors", "food"],
  },
  {
    id: "clownfish",
    creature: "Pip the clownfish",
    problem: "cave",
    say: "Oh dear! Pip the clownfish is lost in a dark cave. What can we use to help him?",
    thanks: "Hooray! Pip can see his way home!",
    tool: "torch",
    choices: ["bubbles", "crane", "torch"],
  },
  {
    id: "crab",
    creature: "Clancy the crab",
    problem: "rock",
    say: "Uh oh! Clancy the crab is stuck under a big rock. What can we use to help him?",
    thanks: "Hooray! Clancy is out!",
    tool: "crane",
    choices: ["crane", "scissors", "food"],
  },
  {
    id: "fish",
    creature: "Bubbles the baby fish",
    problem: "current",
    say: "Oh my! A strong current is pushing Bubbles the baby fish away. What can we use to help?",
    thanks: "Hooray! Bubbles is back with her family!",
    tool: "bubbles",
    choices: ["torch", "bubbles", "scissors"],
  },
  {
    id: "whale",
    creature: "Willa the little whale",
    problem: "hungry",
    say: "Listen! Willa the little whale has a rumbly tummy. What can we use to help her?",
    thanks: "Hooray! Willa is full and happy!",
    tool: "food",
    choices: ["crane", "food", "bubbles"],
  },
];
