---
"@item-enonic-types/lib-freemarker": minor
---

Add `TypedResourceKey<Model>`, a `ResourceKey` that carries the type of the model its template expects.

`render()` has a new overload that takes the model type from such a view, so it no longer has to be passed as a type
argument: `render(view, model)` instead of `render<FreeMarkerParams>(view, model)`. A plain `ResourceKey` works as
before.
