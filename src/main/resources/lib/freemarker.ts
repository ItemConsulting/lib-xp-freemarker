import type { ResourceKey, ScriptValue } from "@enonic-types/core";

export interface Configuration {
  setTemplateLoader(templateLoader: unknown): void;
  getTemplateLoader(): unknown;
  setSharedVariable(name: string, value: unknown): void;
  setTemplateExceptionHandler(templateHandler: unknown): void;
}

declare class FreemarkerService {
  newProcessor(): {
    process(view: string, model: ScriptValue): string;
    processInline(template: string, model: ScriptValue, name: string): string;
    getSource(view: ResourceKey, beginColumn: number, beginLine: number, endColumn: number, endLine: number): string;
  };
  setPortalObject(portal: unknown): void;
  getConfiguration(): Configuration;
}

/**
 * A `ResourceKey` of a template that carries the type of the model the template expects. It is a plain `ResourceKey`
 * at runtime: the model is only there for TypeScript, so that `render()` can check the model against the view.
 *
 * @example
 * const view: TypedResourceKey<{ title: string }> = resolve("article.ftl");
 *
 * render(view, { title: "Hello" });
 */
export interface TypedResourceKey<Model extends object> extends ResourceKey {
  /**
   * Never set. It only holds the type of the model. The name is a plain string, and not a unique symbol, so that two
   * copies of these types in one project (a linked package, or two versions) still agree on it.
   */
  readonly __model?: Model;
}

const service = __.newBean<FreemarkerService>("no.item.freemarker.FreemarkerScriptBean");

/**
 * Renders a FreeMarker template with the provided model and configuration.
 *
 * A `TypedResourceKey` carries the type of the model that its template expects, and the model is checked against it.
 * For a plain `ResourceKey` or a URL the type of the model can be given as the type argument.
 *
 * This overload is the first one on purpose: while the model is still incomplete no overload matches, and TypeScript
 * then takes the first one that has room for the arguments to suggest the fields of the model.
 *
 * @param view A ResourceKey pointing to the template file or a URL that the template loader can resolve
 * @param model The data model to be used in the template
 * @returns The rendered template as a string
 */
export function render<Model extends object>(view: TypedResourceKey<Model> | string, model: NoInfer<Model>): string;

/**
 * Renders a FreeMarker template string with the provided model and configuration.
 *
 * @param view The template content as a string
 * @param model The data model to be used in the template
 * @param name The name of the template as it will appear in error logs.
 * @returns The rendered template as a string
 */
export function render<Model extends object>(view: string, model: Model, name: string): string;

/**
 * Renders a FreeMarker template with the provided model and configuration.
 *
 * @param view Either a ResourceKey pointing to a template file or the template content as a string
 * @param model The data model to be used in the template
 * @param name The name of the template as it will appear in error logs.
 * @returns The rendered template as a string
 */
export function render<Model extends object>(view: string | ResourceKey, model: Model, name?: string): string {
  const processor = service.newProcessor();

  if (name && typeof view === "string") {
    return processor.processInline(view, __.toScriptValue(model), name);
  } else {
    return processor.process(typeof view === "string" ? view : view.getUri(), __.toScriptValue(model));
  }
}

/**
 * Returns the source code for the specified region of the template.
 *
 * @param view        A ResourceKey pointing to the view
 * @param beginColumn the first column of the requested source, 1-based
 * @param beginLine   the first line of the requested source, 1-based
 * @param endColumn   the last column of the requested source, 1-based. If this is beyond the last character of the
 *                    line, it assumes that you want to whole line.
 * @param endLine     the last line of the requested source, 1-based
 */
export function getSource(
  view: ResourceKey,
  beginColumn: number,
  beginLine: number,
  endColumn: number,
  endLine: number,
): string {
  const processor = service.newProcessor();

  return processor.getSource(view, beginColumn, beginLine, endColumn, endLine);
}

/**
 * Returns the current configuration for the FreeMarker service.
 */
export function getConfiguration(): Configuration {
  return service.getConfiguration();
}
