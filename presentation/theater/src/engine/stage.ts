// Scaled 1920x1080 logical stage, letterboxed in paper colour.

export function setupStage(_viewport: HTMLElement, stage: HTMLElement): void {
  const fit = (): void => {
    const s = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
    stage.style.transform = `scale(${s})`;
  };
  stage.style.transformOrigin = '50% 50%';
  fit();
  window.addEventListener('resize', fit);
}

export function stagePointToWorld(x: number, y: number): { x: number; y: number } {
  // Stage coordinates (1920x1080 logical) -> world coordinates uses the camera,
  // which keeps its own transform. Callers that need this ask the camera hook.
  return { x, y };
}
