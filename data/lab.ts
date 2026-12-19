export type Experiment = {
  id: "field" | "kinetic" | "matrix";
  index: string;
  title: string;
  summary: string;
  stack: string[];
  hint: string;
  size: "wide" | "half";
};

export const experiments: Experiment[] = [
  {
    id: "field",
    index: "01",
    title: "Field",
    summary:
      "A lazy-loaded instanced wave grid. Thousands of points breathe in unison and lean toward your pointer — then fall quiet when you leave.",
    stack: ["React Three Fiber", "InstancedMesh", "GLSL-free"],
    hint: "Move across the surface",
    size: "wide",
  },
  {
    id: "kinetic",
    index: "02",
    title: "Kinetic Type",
    summary:
      "Scroll velocity drives slant, stretch and tracking on a block of editorial type. Stop scrolling and it settles itself.",
    stack: ["GSAP", "ScrollTrigger", "Variable axes"],
    hint: "Scroll while this card is in view",
    size: "half",
  },
  {
    id: "matrix",
    index: "03",
    title: "Dot Matrix",
    summary:
      "A 2D canvas pointer field: a grid of dots parts around your cursor and drifts home with a soft spring. Zero dependencies.",
    stack: ["Canvas 2D", "Springs", "DPR-capped"],
    hint: "Drag through the dots",
    size: "half",
  },
];
