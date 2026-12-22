const key = "reelforge:performance";
export const profiles = {
  auto: "Smart Auto",
  cpu: "CPU Only",
  gpu: "GPU Preferred",
  max: "Maximum Performance",
};
export function performanceMode() {
  try {
    const selected = localStorage.getItem(key);
    if (Object.hasOwn(profiles, selected)) return selected;
  } catch {}
  return "auto";
}
export function choosePerformance(mode) {
  if (Object.hasOwn(profiles, mode)) localStorage.setItem(key, mode);
}
