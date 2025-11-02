export const getCurrentProjectHash = () => {
  // Generate a hash based on current project state
  const timestamp = Date.now();

  return `proj_${timestamp}`;
};
