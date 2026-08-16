/** CSS Modules type shim (matches the harness client-package convention). */
declare module '*.module.css' {
  const classes: Record<string, string>
  export default classes
}
