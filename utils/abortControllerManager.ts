class AbortControllerManager {
  private controllers: Record<string, AbortController> = {};

  set(key: string, controller: AbortController) {
    // Cleanup any existing controller for this key
    if (this.controllers[key]) {
      this.controllers[key].abort();
    }
    this.controllers[key] = controller;
  }

  get(key: string): AbortController | undefined {
    return this.controllers[key];
  }

  abort(key: string): boolean {
    const controller = this.controllers[key];

    if (controller) {
      controller.abort();
      delete this.controllers[key];

      return true;
    }

    return false;
  }

  abortAll(): void {
    Object.values(this.controllers).forEach((controller) => {
      controller.abort();
    });
    this.controllers = {};
  }

  has(key: string): boolean {
    return !!this.controllers[key] && !this.controllers[key].signal.aborted;
  }

  cleanup(key: string): void {
    delete this.controllers[key];
  }

  getAll(): Record<string, AbortController> {
    return { ...this.controllers };
  }
}

// Create a singleton instance
export const globalAbortControllerManager = new AbortControllerManager();
